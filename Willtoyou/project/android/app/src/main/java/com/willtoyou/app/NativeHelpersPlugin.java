package com.willtoyou.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.ContactsContract;
import android.Manifest;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.view.Window;
import android.view.WindowManager;

import androidx.activity.result.ActivityResult;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PermissionState;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.util.ArrayList;

/**
 * Sistemin kendi pencerelerini kullanır, bu yüzden uygulamaya mikrofon ya da rehber izni gerekmez:
 *  - listen: Google'ın sesle yazma penceresi
 *  - startDictation / stopDictation: sürekli sesle yazma (kullanıcı "Bitir"e basana kadar dinler; yalnızca bu özellik mikrofon izni ister)
 *  - pickContact: telefonun rehber seçicisi (yalnızca seçilen kişinin adı ve numarası uygulamaya geçer)
 */
@CapacitorPlugin(name = "NativeHelpers", permissions = { @Permission(strings = { Manifest.permission.RECORD_AUDIO }, alias = "mic") })
public class NativeHelpersPlugin extends Plugin {

    @PluginMethod
    public void listen(PluginCall call) {
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, call.getString("language", "tr-TR"));
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        try {
            startActivityForResult(call, intent, "listenResult");
        } catch (ActivityNotFoundException e) {
            call.reject("unavailable");
        }
    }

    @ActivityCallback
    private void listenResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.reject("cancelled");
            return;
        }
        ArrayList<String> texts = result.getData().getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (texts == null || texts.isEmpty()) {
            call.reject("empty");
            return;
        }
        JSObject out = new JSObject();
        out.put("text", texts.get(0));
        call.resolve(out);
    }

    // ───────────── Sürekli sesle yazma ─────────────
    private SpeechRecognizer recognizer;
    private boolean dictating = false;
    private String dictLang = "tr-TR";
    private int failStreak = 0;
    private final Handler main = new Handler(Looper.getMainLooper());

    @PluginMethod
    public void startDictation(PluginCall call) {
        dictLang = call.getString("language", "tr-TR");
        if (!SpeechRecognizer.isRecognitionAvailable(getContext())) {
            call.reject("unavailable");
            return;
        }
        if (getPermissionState("mic") != PermissionState.GRANTED) {
            requestPermissionForAlias("mic", call, "micPermResult");
            return;
        }
        beginDictation(call);
    }

    @PermissionCallback
    private void micPermResult(PluginCall call) {
        if (getPermissionState("mic") == PermissionState.GRANTED) beginDictation(call);
        else call.reject("denied");
    }

    private void beginDictation(PluginCall call) {
        main.post(() -> {
            destroyRecognizer();
            dictating = true;
            failStreak = 0;
            recognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
            recognizer.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle params) { failStreak = 0; }
                @Override public void onBeginningOfSpeech() { }
                @Override public void onRmsChanged(float rmsdB) { }
                @Override public void onBufferReceived(byte[] buffer) { }
                @Override public void onEndOfSpeech() { }
                @Override public void onEvent(int eventType, Bundle params) { }

                @Override
                public void onPartialResults(Bundle partial) {
                    String t = first(partial);
                    if (t != null) emit(t, false);
                }

                @Override
                public void onResults(Bundle results) {
                    String t = first(results);
                    if (t != null) emit(t, true);
                    if (dictating) restart(250);
                    else finishDictation(null);
                }

                @Override
                public void onError(int error) {
                    if (!dictating) { finishDictation(null); return; }
                    // 6: konuşma yok, 7: eşleşme yok → sessizlikte durma, dinlemeye devam et
                    if (error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT || error == SpeechRecognizer.ERROR_NO_MATCH) { restart(150); return; }
                    if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) { finishDictation("denied"); return; }
                    if (++failStreak > 4) { finishDictation("failed"); return; }
                    restart(error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY ? 600 : 900);
                }
            });
            listenOnce();
            call.resolve();
        });
    }

    private void listenOnce() {
        if (recognizer == null) return;
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, dictLang);
        intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        intent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getContext().getPackageName());
        recognizer.startListening(intent);
    }

    private void restart(long delayMs) {
        main.postDelayed(() -> {
            if (dictating && recognizer != null) {
                try {
                    recognizer.cancel();
                    listenOnce();
                } catch (RuntimeException e) {
                    finishDictation("failed");
                }
            }
        }, delayMs);
    }

    private static String first(Bundle b) {
        if (b == null) return null;
        ArrayList<String> list = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        return (list == null || list.isEmpty()) ? null : list.get(0);
    }

    private void emit(String text, boolean isFinal) {
        JSObject o = new JSObject();
        o.put("text", text);
        o.put("final", isFinal);
        notifyListeners("dictation", o);
    }

    private void finishDictation(String error) {
        dictating = false;
        destroyRecognizer();
        JSObject o = new JSObject();
        if (error != null) o.put("error", error);
        notifyListeners("dictationEnd", o);
    }

    private void destroyRecognizer() {
        if (recognizer != null) {
            try {
                recognizer.cancel();
                recognizer.destroy();
            } catch (RuntimeException ignored) { }
            recognizer = null;
        }
    }

    @PluginMethod
    public void stopDictation(PluginCall call) {
        main.post(() -> {
            if (dictating && recognizer != null) {
                dictating = false; // son sözü teslim edip bitirir
                try {
                    recognizer.stopListening();
                } catch (RuntimeException e) {
                    finishDictation(null);
                }
                main.postDelayed(() -> { if (recognizer != null) finishDictation(null); }, 2500);
            }
            call.resolve();
        });
    }

    @Override
    protected void handleOnDestroy() {
        dictating = false;
        destroyRecognizer();
    }

    @PluginMethod
    public void pickContact(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_PICK, ContactsContract.CommonDataKinds.Phone.CONTENT_URI);
        try {
            startActivityForResult(call, intent, "pickResult");
        } catch (ActivityNotFoundException e) {
            call.reject("unavailable");
        }
    }

    @ActivityCallback
    private void pickResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.reject("cancelled");
            return;
        }
        Uri uri = result.getData().getData();
        if (uri == null) {
            call.reject("empty");
            return;
        }
        String[] cols = {
            ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
            ContactsContract.CommonDataKinds.Phone.NUMBER
        };
        try (Cursor c = getContext().getContentResolver().query(uri, cols, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                JSObject out = new JSObject();
                out.put("name", c.getString(0));
                out.put("phone", c.getString(1));
                call.resolve(out);
                return;
            }
        } catch (SecurityException e) {
            call.reject("denied");
            return;
        }
        call.reject("empty");
    }

    /** Ekran görüntüsü / ekran kaydı / son uygulamalar önizlemesini engeller ya da serbest bırakır. */
    @PluginMethod
    public void setSecureScreen(PluginCall call) {
        final boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        getActivity().runOnUiThread(() -> {
            Window window = getActivity().getWindow();
            if (enabled) {
                window.addFlags(WindowManager.LayoutParams.FLAG_SECURE);
            } else {
                window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
            }
            call.resolve();
        });
    }

    /** Cihazın root'lu görünüp görünmediği (yalnızca kullanıcıyı bilgilendirmek için; uygulama engellenmez). */
    @PluginMethod
    public void isRooted(PluginCall call) {
        JSObject out = new JSObject();
        out.put("rooted", isDeviceRooted());
        call.resolve(out);
    }

    private boolean isDeviceRooted() {
        String tags = Build.TAGS;
        if (tags != null && tags.contains("test-keys")) return true;
        String[] paths = {
            "/system/app/Superuser.apk",
            "/system/bin/su",
            "/system/xbin/su",
            "/sbin/su",
            "/su/bin/su",
            "/system/sd/xbin/su"
        };
        for (String path : paths) {
            if (new File(path).exists()) return true;
        }
        return false;
    }
}
