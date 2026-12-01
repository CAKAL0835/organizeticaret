import { supabase } from './supabase';

export type ContactKind = 'family' | 'friend';
export type DeliveryMode = 'on_date' | 'on_death';

export type RecipientType = 'family' | 'friend';

const fail = (error: { message: string } | null) => {
  if (error) throw new Error(error.message);
};

// ───────────── Kişiler ─────────────
export interface ContactFields {
  name: string;
  email: string;
  phone: string;
  relationship?: string;
  whatsapp: string;
  telegram: string;
  facebook: string;
  instagram: string;
  isTrusted?: boolean;
}

export interface Contact extends ContactFields {
  id: string;
  userId: string;
  kind: ContactKind;
  relationship: string;
  isTrusted: boolean;
}

interface ContactRow {
  id: string;
  user_id: string;
  kind: ContactKind;
  name: string;
  email: string;
  phone: string;
  relationship: string;
  whatsapp: string;
  telegram: string;
  facebook: string;
  instagram: string;
  is_trusted: boolean;
}

const toContact = (r: ContactRow): Contact => ({
  id: r.id,
  userId: r.user_id,
  kind: r.kind,
  name: r.name,
  email: r.email,
  phone: r.phone,
  relationship: r.relationship,
  whatsapp: r.whatsapp,
  telegram: r.telegram,
  facebook: r.facebook,
  instagram: r.instagram,
  isTrusted: r.is_trusted ?? false,
});

export async function listContacts(kind?: ContactKind): Promise<Contact[]> {
  let q = supabase.from('contacts').select('*').order('created_at', { ascending: true });
  if (kind) q = q.eq('kind', kind);
  const { data, error } = await q;
  fail(error);
  return (data as ContactRow[]).map(toContact);
}

export async function saveContact(kind: ContactKind, fields: ContactFields, id?: string): Promise<Contact> {
  const { isTrusted, ...rest } = fields;
  const payload = { ...rest, relationship: fields.relationship ?? '', kind, is_trusted: isTrusted ?? false };
  const query = id
    ? supabase.from('contacts').update(payload).eq('id', id)
    : supabase.from('contacts').insert(payload);
  const { data, error } = await query.select().single();
  fail(error);
  return toContact(data as ContactRow);
}

export async function deleteContact(id: string): Promise<void> {
  const { error } = await supabase.from('contacts').delete().eq('id', id);
  fail(error);
}

// ───────────── Mektuplar ─────────────
export interface LetterMessage {
  id: string;
  recipientName: string;
  recipientType: RecipientType;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  deliveryOptions: string[];
  contactId: string | null;
  sendMonth: number | null;
  sendDay: number | null;
  deliveryMode: DeliveryMode;
}

interface MessageRow {
  id: string;
  recipient_name: string;
  recipient_type: RecipientType;
  title: string;
  content: string;
  delivery_options: string[];
  contact_id: string | null;
  send_month: number | null;
  send_day: number | null;
  delivery_mode?: DeliveryMode;
  created_at: string;
  updated_at: string;
}

const toMessage = (r: MessageRow): LetterMessage => ({
  id: r.id,
  recipientName: r.recipient_name,
  recipientType: r.recipient_type,
  title: r.title,
  content: r.content,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  deliveryOptions: r.delivery_options ?? [],
  contactId: r.contact_id,
  sendMonth: r.send_month,
  sendDay: r.send_day,
  deliveryMode: r.delivery_mode ?? 'on_death',
});

export async function listMessages(): Promise<LetterMessage[]> {
  const { data, error } = await supabase.from('messages').select('*').order('created_at', { ascending: false });
  fail(error);
  return (data as MessageRow[]).map(toMessage);
}

export async function saveMessage(
  fields: { recipientName: string; recipientType: RecipientType; title: string; content: string; contactId?: string | null; sendMonth?: number | null; sendDay?: number | null; deliveryMode?: DeliveryMode },
  id?: string
): Promise<LetterMessage> {
  const payload = {
    contact_id: fields.contactId ?? null,
    send_at: null,
    send_month: fields.deliveryMode === 'on_date' ? (fields.sendMonth ?? null) : null,
    send_day: fields.deliveryMode === 'on_date' ? (fields.sendDay ?? null) : null,
    delivery_mode: fields.deliveryMode ?? 'on_death',
    recipient_name: fields.recipientName,
    recipient_type: fields.recipientType,
    title: fields.title,
    content: fields.content,
    updated_at: new Date().toISOString(),
  };
  const query = id ? supabase.from('messages').update(payload).eq('id', id) : supabase.from('messages').insert(payload);
  const { data, error } = await query.select().single();
  fail(error);
  return toMessage(data as MessageRow);
}

export async function setMessageDelivery(id: string, deliveryOptions: string[]): Promise<void> {
  const { error } = await supabase.from('messages').update({ delivery_options: deliveryOptions }).eq('id', id);
  fail(error);
}

export async function deleteMessage(id: string): Promise<void> {
  const { error } = await supabase.from('messages').delete().eq('id', id);
  fail(error);
}

// ───────────── Videolar ─────────────
export interface VideoMessage {
  id: string;
  recipientName: string;
  recipientType: RecipientType;
  title: string;
  description: string;
  storagePath: string | null;
  durationSeconds: number | null;
  createdAt: string;
  updatedAt: string;
  deliveryOptions: string[];
  contactId: string | null;
  sendMonth: number | null;
  sendDay: number | null;
  deliveryMode: DeliveryMode;
}

interface VideoRow {
  id: string;
  recipient_name: string;
  recipient_type: RecipientType;
  title: string;
  description: string;
  storage_path: string | null;
  duration_seconds: number | null;
  delivery_options: string[];
  contact_id: string | null;
  send_month: number | null;
  send_day: number | null;
  delivery_mode?: DeliveryMode;
  created_at: string;
  updated_at: string;
}

const toVideo = (r: VideoRow): VideoMessage => ({
  id: r.id,
  recipientName: r.recipient_name,
  recipientType: r.recipient_type,
  title: r.title,
  description: r.description,
  storagePath: r.storage_path,
  durationSeconds: r.duration_seconds,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  deliveryOptions: r.delivery_options ?? [],
  contactId: r.contact_id,
  sendMonth: r.send_month,
  sendDay: r.send_day,
  deliveryMode: r.delivery_mode ?? 'on_death',
});

export async function listVideos(): Promise<VideoMessage[]> {
  const { data, error } = await supabase.from('videos').select('*').order('created_at', { ascending: false });
  fail(error);
  return (data as VideoRow[]).map(toVideo);
}

export async function saveVideo(
  fields: { recipientName: string; recipientType: RecipientType; title: string; description: string; contactId?: string | null; sendMonth?: number | null; sendDay?: number | null; deliveryMode?: DeliveryMode },
  file: File | null,
  id?: string,
  existingPath?: string | null
): Promise<VideoMessage> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Oturum bulunamadı.');

  let storagePath = existingPath ?? null;
  if (file) {
    const ext = file.name.includes('.') ? file.name.split('.').pop() : 'mp4';
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
    const { error: upErr } = await supabase.storage.from('videos').upload(path, file, { contentType: file.type });
    fail(upErr);
    if (existingPath) await supabase.storage.from('videos').remove([existingPath]);
    storagePath = path;
  }

  const payload = {
    contact_id: fields.contactId ?? null,
    send_at: null,
    send_month: fields.deliveryMode === 'on_date' ? (fields.sendMonth ?? null) : null,
    send_day: fields.deliveryMode === 'on_date' ? (fields.sendDay ?? null) : null,
    delivery_mode: fields.deliveryMode ?? 'on_death',
    recipient_name: fields.recipientName,
    recipient_type: fields.recipientType,
    title: fields.title,
    description: fields.description,
    storage_path: storagePath,
    updated_at: new Date().toISOString(),
  };
  const query = id ? supabase.from('videos').update(payload).eq('id', id) : supabase.from('videos').insert(payload);
  const { data, error } = await query.select().single();
  fail(error);
  return toVideo(data as VideoRow);
}

export async function setVideoDelivery(id: string, deliveryOptions: string[]): Promise<void> {
  const { error } = await supabase.from('videos').update({ delivery_options: deliveryOptions }).eq('id', id);
  fail(error);
}

export async function deleteVideo(video: VideoMessage): Promise<void> {
  if (video.storagePath) await supabase.storage.from('videos').remove([video.storagePath]);
  const { error } = await supabase.from('videos').delete().eq('id', video.id);
  fail(error);
}

export async function getVideoUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from('videos').createSignedUrl(path, 3600);
  fail(error);
  return data!.signedUrl;
}

// ───────────── Günlük ─────────────
export interface DiaryEntry {
  id: string;
  date: string;
  content: string;
  recipients: string[];
  createdAt: string;
  updatedAt: string;
}

interface DiaryRow {
  id: string;
  entry_date: string;
  content: string;
  recipient_ids: string[];
  created_at: string;
  updated_at: string;
}

const toDiary = (r: DiaryRow): DiaryEntry => ({
  id: r.id,
  date: r.entry_date,
  content: r.content,
  recipients: r.recipient_ids ?? [],
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

export async function listDiaryEntries(): Promise<DiaryEntry[]> {
  const { data, error } = await supabase.from('diary_entries').select('*').order('entry_date', { ascending: false });
  fail(error);
  return (data as DiaryRow[]).map(toDiary);
}

export async function saveDiaryEntry(
  fields: { date: string; content: string; recipients: string[] },
  id?: string
): Promise<DiaryEntry> {
  const payload = {
    entry_date: fields.date,
    content: fields.content,
    recipient_ids: fields.recipients,
    updated_at: new Date().toISOString(),
  };
  const query = id ? supabase.from('diary_entries').update(payload).eq('id', id) : supabase.from('diary_entries').insert(payload);
  const { data, error } = await query.select().single();
  fail(error);
  return toDiary(data as DiaryRow);
}

export async function deleteDiaryEntry(id: string): Promise<void> {
  const { error } = await supabase.from('diary_entries').delete().eq('id', id);
  fail(error);
}

export async function listDiaryRecipientIds(): Promise<string[]> {
  const { data, error } = await supabase.from('diary_recipients').select('contact_id');
  fail(error);
  return (data ?? []).map((r: { contact_id: string }) => r.contact_id);
}

export async function setDiaryRecipientIds(ids: string[]): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Oturum bulunamadı.');
  const { error: delErr } = await supabase.from('diary_recipients').delete().eq('user_id', user.id);
  fail(delErr);
  if (ids.length) {
    const { error } = await supabase.from('diary_recipients').insert(ids.map((contact_id) => ({ user_id: user.id, contact_id })));
    fail(error);
  }
}

// ───────────── Özet sayılar ─────────────
export async function countAll(): Promise<{ family: number; friends: number; messages: number; videos: number }> {
  const count = async (table: string, kind?: ContactKind) => {
    let q = supabase.from(table).select('id', { count: 'exact', head: true });
    if (kind) q = q.eq('kind', kind);
    const { count: c, error } = await q;
    fail(error);
    return c ?? 0;
  };
  const [family, friends, messages, videos] = await Promise.all([
    count('contacts', 'family'),
    count('contacts', 'friend'),
    count('messages'),
    count('videos'),
  ]);
  return { family, friends, messages, videos };
}

// ───────────── Motor: teslimat durumu ve olaylar ─────────────
export interface DeliveryRow {
  id: string;
  kind: 'message' | 'video' | 'diary';
  recipientName: string;
  channel: string;
  status: 'pending' | 'sent' | 'failed' | 'skipped' | 'cancelled';
  scheduledFor: string;
  sentAt: string | null;
  openedAt: string | null;
  lastError: string | null;
}

export async function listDeliveries(): Promise<DeliveryRow[]> {
  const { data, error } = await supabase
    .from('deliveries')
    .select('id, kind, recipient_name, channel, status, scheduled_for, sent_at, opened_at, last_error')
    .order('scheduled_for', { ascending: true });
  fail(error);
  return (data ?? []).map((r) => ({
    id: r.id,
    kind: r.kind,
    recipientName: r.recipient_name,
    channel: r.channel,
    status: r.status,
    scheduledFor: r.scheduled_for,
    sentAt: r.sent_at,
    openedAt: r.opened_at,
    lastError: r.last_error,
  }));
}

export interface EngineEvent {
  id: string;
  kind: string;
  detail: Record<string, unknown>;
  createdAt: string;
}

export async function listEngineEvents(limit = 20): Promise<EngineEvent[]> {
  const { data, error } = await supabase
    .from('engine_events')
    .select('id, kind, detail, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);
  fail(error);
  return (data ?? []).map((r) => ({ id: r.id, kind: r.kind, detail: r.detail ?? {}, createdAt: r.created_at }));
}

/** Tatil modu: gün sayısı (en çok 60). 0 = kapat. */
export async function setPause(days: number): Promise<string | null> {
  const { data, error } = await supabase.rpc('set_pause', { p_days: days });
  fail(error);
  return (data as string | null) ?? null;
}

// ───────────── Atama (kime ne gidecek) ─────────────
export interface AssignOptions {
  messageIds: string[];
  videoIds: string[];
  mode: DeliveryMode;
  month: number | null;
  day: number | null;
}

/** Seçili mektup ve videoları kişiye atar; teslimat biçimi (hemen / ay-gün) hepsine uygulanır. */
export async function assignItems(contact: Contact, o: AssignOptions): Promise<void> {
  const payload = {
    contact_id: contact.id,
    recipient_name: contact.name,
    recipient_type: contact.kind,
    delivery_mode: o.mode,
    send_at: null,
    send_month: o.mode === 'on_date' ? o.month : null,
    send_day: o.mode === 'on_date' ? o.day : null,
    updated_at: new Date().toISOString(),
  };
  if (o.messageIds.length) {
    const { error } = await supabase.from('messages').update(payload).in('id', o.messageIds);
    fail(error);
  }
  if (o.videoIds.length) {
    const { error } = await supabase.from('videos').update(payload).in('id', o.videoIds);
    fail(error);
  }
}

/** Mektup/videonun alıcısını kaldırır (alıcı atanana kadar gönderilmez). */
export async function unassignItems(messageIds: string[], videoIds: string[]): Promise<void> {
  const payload = { contact_id: null, recipient_name: '', updated_at: new Date().toISOString() };
  if (messageIds.length) {
    const { error } = await supabase.from('messages').update(payload).in('id', messageIds);
    fail(error);
  }
  if (videoIds.length) {
    const { error } = await supabase.from('videos').update(payload).in('id', videoIds);
    fail(error);
  }
}
