// Tarayıcının alert() penceresi telefondaki uygulamada her zaman görünmeyebilir;
// bu yüzden uyarıları uygulamanın kendi bildirim penceresiyle gösteririz.
const OK: Record<string, string> = { tr: 'Tamam', en: 'OK', de: 'OK', fr: 'OK', ru: 'ОК', zh: '确定', ar: 'حسنًا' };

function okLabel(): string {
  try {
    return OK[localStorage.getItem('willtoyou-language') || 'tr'] ?? 'OK';
  } catch {
    return 'OK';
  }
}

export function installDialogs(): void {
  window.alert = (message?: unknown) => {
    const overlay = document.createElement('div');
    overlay.setAttribute('role', 'alertdialog');
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px';

    const box = document.createElement('div');
    box.style.cssText =
      'background:#fff;border-radius:16px;padding:20px;max-width:360px;width:100%;box-shadow:0 10px 40px rgba(0,0,0,.3);font-family:Inter,system-ui,sans-serif';

    const text = document.createElement('p');
    text.style.cssText = 'margin:0 0 16px;color:#1f2937;font-size:15px;line-height:1.5;white-space:pre-wrap;word-break:break-word';
    text.textContent = String(message ?? '');

    const button = document.createElement('button');
    button.textContent = okLabel();
    button.style.cssText = 'width:100%;padding:10px;border:0;border-radius:12px;background:#0e1628;color:#fff;font-size:15px;font-weight:600';
    button.onclick = () => overlay.remove();

    box.append(text, button);
    overlay.append(box);
    document.body.append(overlay);
    button.focus();
  };
}
