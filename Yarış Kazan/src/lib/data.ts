// Mobil uygulamanın Supabase veri katmanı (şema: supabase/migrations)
import { Capacitor } from '@capacitor/core';
import { supabase } from './supabase';
import type { Task } from '../App';

export type SubmissionMethod = 'card' | 'wallet' | 'transfer';
export type ParticipantStatus = 'playing' | 'finalist' | 'eliminated' | 'winner';

export interface Contest {
  id: string;
  title: string;
  contest_date: string;
  status: 'scheduled' | 'live' | 'final' | 'finished';
  started_at: string | null;
  sponsor_name: string | null; // cevapların verileceği sponsor platform, örn. 'Acil Destek'
  answer_url: string | null; // "Yarışmaya Katıl" bu linke yönlendirir
  prize_label: string | null; // ödül metni (para veya ürün)
}

const CONTEST_COLUMNS = 'id, title, contest_date, status, started_at, sponsor_name, answer_url, prize_label';

// Yarışmacıya görünen soru: doğru cevap bu tabloda YOKTUR (question_keys yalnızca yöneticide)
export interface LiveQuestion {
  id: string;
  text: string;
  options: string[];
  time_limit: number;
  status: 'live' | 'closed';
  published_at: string | null;
}

export interface Payout {
  id: string;
  amount: number;
  prize_label: string | null;
  status: 'awaiting_iban' | 'pending' | 'paid';
  scheduled_for: string | null;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  created_at: string;
}

const check = <T>({ data, error }: { data: T; error: { message: string } | null }): T => {
  if (error) throw new Error(error.message);
  return data;
};

export const todayISO = () => new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD, yerel saat

interface TaskRow {
  id: string;
  title: string;
  description: string;
  organization: string | null;
  amount: number | null;
  task_date: string;
  deadline: string | null;
}

interface SubmissionRow {
  id: string;
  task_id: string;
  status: Task['approvalStatus'];
  review_note: string | null;
  tasks?: TaskRow | null;
}

const toTask = (t: TaskRow, sub?: SubmissionRow | null): Task => ({
  id: t.id,
  title: t.title,
  description: t.description,
  organization: t.organization ?? undefined,
  amount: t.amount ?? undefined,
  type: 'in-app',
  deadline: t.deadline ?? t.task_date,
  contestDate: t.task_date,
  isCompleted: Boolean(sub),
  approvalStatus: sub?.status ?? 'pending',
  reviewNote: sub?.review_note ?? undefined,
});

// Sıradaki sosyal görev: görevler yarışma gününden günler önce duyurulabilir.
// Bugün ve sonrasındaki görevlerden henüz teslim edilmemiş ilki, hepsi teslim edildiyse en yakını.
export async function fetchTodayTask(userId: string): Promise<Task | undefined> {
  const tasks = check(
    await supabase
      .from('tasks')
      .select('id, title, description, organization, amount, task_date, deadline')
      .gte('task_date', todayISO())
      .eq('is_published', true)
      .order('task_date', { ascending: true })
      .limit(10)
  ) as TaskRow[];
  if (!tasks.length) return undefined;
  const subs = check(
    await supabase.from('task_submissions').select('id, task_id, status, review_note').eq('user_id', userId).in('task_id', tasks.map(t => t.id))
  ) as SubmissionRow[];
  const subOf = (t: TaskRow) => subs.find(s => s.task_id === t.id);
  const task = tasks.find(t => !subOf(t) || subOf(t)!.status === 'rejected') ?? tasks[0];
  return toTask(task, subOf(task));
}

// Profil için görev geçmişi (yalnızca teslim edilenler)
export async function fetchMySubmissions(userId: string): Promise<Task[]> {
  const rows = check(
    await supabase
      .from('task_submissions')
      .select('id, task_id, status, review_note, tasks(id, title, description, organization, amount, task_date, deadline)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
  ) as unknown as SubmissionRow[];
  return rows.filter(r => r.tasks).map(r => toTask(r.tasks!, r));
}

// Görev teslimi: havale dekontu özel depoya yüklenir; reddedilmiş teslim yeniden gönderilir
export async function submitTask(userId: string, task: Task, method: SubmissionMethod, receipt: File | null) {
  let receipt_path: string | null = null;
  if (receipt) {
    const ext = receipt.name.split('.').pop()?.toLowerCase() || 'bin';
    receipt_path = `${userId}/${task.id}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('receipts').upload(receipt_path, receipt, { contentType: receipt.type || undefined });
    if (error) throw new Error('Dekont yüklenemedi: ' + error.message);
  }
  if (task.isCompleted && task.approvalStatus === 'rejected') {
    check(
      await supabase
        .from('task_submissions')
        .update({ method, receipt_path, status: 'pending', review_note: null, reviewed_at: null, reviewed_by: null })
        .eq('task_id', task.id)
        .eq('user_id', userId)
        .select()
    );
  } else {
    check(await supabase.from('task_submissions').insert({ task_id: task.id, method, receipt_path }).select());
  }
}

// Canlı ya da finaldeki yarışma
export async function fetchActiveContest(): Promise<Contest | null> {
  const rows = check(
    await supabase.from('contests').select(CONTEST_COLUMNS).in('status', ['live', 'final']).order('started_at', { ascending: false }).limit(1)
  ) as Contest[];
  return rows[0] ?? null;
}

// Yöneticinin planladığı en yakın yarışma (bugün veya sonrası)
export async function fetchScheduledContest(): Promise<Contest | null> {
  const rows = check(
    await supabase.from('contests').select(CONTEST_COLUMNS).eq('status', 'scheduled').gte('contest_date', todayISO()).order('contest_date', { ascending: true }).limit(1)
  ) as Contest[];
  return rows[0] ?? null;
}

// Yarışmaya katıl (zaten katıldıysa bir şey yapmaz)
export async function joinContest(contestId: string) {
  check(await supabase.from('participants').upsert({ contest_id: contestId }, { onConflict: 'contest_id,user_id', ignoreDuplicates: true }).select());
}

export async function fetchMyParticipant(contestId: string, userId: string): Promise<ParticipantStatus | null> {
  const rows = check(await supabase.from('participants').select('status').eq('contest_id', contestId).eq('user_id', userId).limit(1)) as { status: ParticipantStatus }[];
  return rows[0]?.status ?? null;
}

// Yayındaki (yoksa en son kapanan) soru ve şimdiye kadar yayınlanan soru sayısı
export async function fetchQuestionState(contestId: string) {
  const rows = check(
    await supabase
      .from('questions')
      .select('id, text, options, time_limit, status, published_at')
      .eq('contest_id', contestId)
      .in('status', ['live', 'closed'])
      .order('published_at', { ascending: true })
  ) as LiveQuestion[];
  const live = rows.find(q => q.status === 'live') ?? null;
  return { question: live, asked: rows.length };
}

export async function fetchMyAnswer(questionId: string, userId: string): Promise<number | null> {
  const rows = check(await supabase.from('answers').select('answer').eq('question_id', questionId).eq('user_id', userId).limit(1)) as { answer: number }[];
  return rows[0]?.answer ?? null;
}

export async function submitAnswer(questionId: string, answer: number) {
  check(await supabase.from('answers').insert({ question_id: questionId, answer }).select());
}

// Kazanılmış ve henüz ödenmemiş ödül
export async function fetchMyOpenPayout(userId: string): Promise<Payout | null> {
  const rows = check(
    await supabase.from('payouts').select('id, amount, prize_label, status, scheduled_for').eq('user_id', userId).neq('status', 'paid').order('created_at', { ascending: false }).limit(1)
  ) as Payout[];
  return rows[0] ?? null;
}

export async function submitIban(payoutId: string, iban: string) {
  check(await supabase.rpc('submit_iban', { p_payout: payoutId, p_iban: iban }));
}

export async function fetchActiveHostNames(): Promise<string> {
  const rows = check(await supabase.from('hosts').select('name').eq('is_active', true).order('sort_order')) as { name: string }[];
  return rows.map(h => h.name).join(' & ');
}

// Kullanıcıya uyan son duyurular: şehir/cinsiyet/yaş filtresi ve kişi seçimi sunucuda (RLS) uygulanır
export async function fetchAnnouncements(): Promise<Announcement[]> {
  return check(
    await supabase.from('notifications').select('id, title, message, created_at').order('created_at', { ascending: false }).limit(3)
  ) as Announcement[];
}

// Yarışmacının bu yarışmanın ödülüne hakkı var mı (o günün görev(ler)i onaylandı mı)
export async function fetchPrizeEligible(contestId: string, userId: string): Promise<boolean | null> {
  const { data, error } = await supabase.rpc('prize_eligible', { p_contest: contestId, p_user: userId });
  if (error) return null;
  return typeof data === 'boolean' ? data : null;
}

// Sponsor linkini açar: Android'de sistem tarayıcısı / ilgili uygulama, web'de yeni sekme
export function openExternal(url: string) {
  if (Capacitor.isNativePlatform()) window.location.href = url;
  else window.open(url, '_blank', 'noopener');
}

// Sponsor sayfasına gömülü cevap butonu modu (?embed=1)
export const isEmbedMode = () => {
  try {
    return new URLSearchParams(window.location.search).has('embed');
  } catch {
    return false;
  }
};

// ---------------------------------------------------------------------
// SUNUCU PANELİ (yalnızca yöneticinin sunucu olarak bağladığı hesaplar)
// ---------------------------------------------------------------------
export interface HostQuestion {
  id: string;
  text: string;
  options: string[];
  time_limit: number;
  status: 'draft' | 'live' | 'closed';
  published_at: string | null;
  correct_answer: number | null;
}

export interface HostConsole {
  questions: HostQuestion[];
  distribution: number[];
  stats: { total_players: number; still_perfect: number; finalist_count: number; eliminated_count: number };
  finalists: { name: string; city: string | null; status: 'finalist' | 'winner' }[];
}

export async function fetchIsHost(userId: string): Promise<boolean> {
  const rows = check(await supabase.from('hosts').select('id').eq('user_id', userId).limit(1)) as { id: string }[];
  return rows.length > 0;
}

export async function fetchHostConsole(contestId: string): Promise<HostConsole> {
  return check(await supabase.rpc('host_console', { p_contest: contestId })) as HostConsole;
}

export async function hostPublishQuestion(questionId: string) {
  check(await supabase.rpc('host_publish_question', { p_question: questionId }));
}

export async function hostCloseQuestion(questionId: string) {
  check(await supabase.rpc('host_close_question', { p_question: questionId }));
}
