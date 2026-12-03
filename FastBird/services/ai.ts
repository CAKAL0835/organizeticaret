import { supabase } from '../utils/supabase';

/**
 * Yapay zeka servisleri. API anahtarı uygulamada YOKTUR; tüm çağrılar Supabase Edge Function'larından geçer.
 */

export type ChatMsg = { role: 'user' | 'assistant'; content: string };
export type AiError = 'ai_not_configured' | 'ai_disabled' | 'daily_limit' | 'ai_busy' | 'ai_failed' | 'not_authenticated' | 'unavailable';

async function errCode(error: any): Promise<AiError> {
  try {
    const status = error?.context?.status;
    if (status === 404) return 'unavailable';
    const body = await error?.context?.json?.();
    if (body?.error) return body.error as AiError;
  } catch { /* gövde okunamadı */ }
  return 'ai_failed';
}

export async function askAssistant(messages: ChatMsg[], lang: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke('ai-assistant', { body: { messages, lang } });
  if (error) throw new Error(await errCode(error));
  if (!data?.reply) throw new Error('ai_failed');
  return data.reply as string;
}

export type DocType = 'id_card' | 'driver_license' | 'vehicle_registration' | 'vehicle_photo';
export type DocStatus = 'uploaded' | 'ai_ok' | 'ai_flagged' | 'ai_error' | 'approved' | 'rejected';

export interface CourierDoc {
  id: string;
  doc_type: DocType;
  status: DocStatus;
  ai_summary: string | null;
  ai_result: { issues?: string[] } | null;
  created_at: string;
}

export const docService = {
  async list(): Promise<CourierDoc[]> {
    const { data, error } = await supabase
      .from('courier_documents')
      .select('id, doc_type, status, ai_summary, ai_result, created_at')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as CourierDoc[];
  },

  async analysisEnabled(): Promise<boolean> {
    const { data } = await supabase.from('app_settings').select('value').eq('key', 'ai_doc_analysis_enabled').maybeSingle();
    return data?.value === true;
  },

  /** Belgeyi ÖZEL depoya yükler, kaydı açar ve (ayar açıksa) yapay zeka analizini başlatır. */
  async upload(docType: DocType, uri: string, consent: boolean): Promise<CourierDoc> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('not_authenticated');

    const blob = await (await fetch(uri)).blob();
    const mime = ['image/jpeg', 'image/png', 'image/webp'].includes(blob.type) ? blob.type : 'image/jpeg';
    if (blob.size > 5 * 1024 * 1024) throw new Error('file_too_large');
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const path = `${user.id}/${docType}-${Date.now()}.${ext}`;

    const up = await supabase.storage.from('courier-docs').upload(path, blob, { contentType: mime, upsert: false });
    if (up.error) throw up.error;

    const ins = await supabase
      .from('courier_documents')
      .insert({ user_id: user.id, doc_type: docType, storage_path: path, consent_ai: consent })
      .select('id, doc_type, status, ai_summary, ai_result, created_at')
      .single();
    if (ins.error) {
      await supabase.storage.from('courier-docs').remove([path]).catch(() => {});
      throw ins.error;
    }
    const row = ins.data as CourierDoc;

    if (consent && (await docService.analysisEnabled())) {
      const { data, error } = await supabase.functions.invoke('ai-verify-doc', { body: { document_id: row.id } });
      if (!error && data?.status) return { ...row, status: data.status, ai_summary: data.summary ?? null, ai_result: data.result ?? null };
      // analiz başarısız olsa bile belge kayıtlıdır; yönetici elle inceler
      const fresh = await docService.list().catch(() => []);
      return fresh.find((d) => d.id === row.id) ?? row;
    }
    return row;
  }
};
