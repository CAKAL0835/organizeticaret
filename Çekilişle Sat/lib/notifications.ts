import { supabase } from '@/lib/supabase';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  image: string | null;
  createdAt: string;
  isRead: boolean;
  broadcast: boolean;
}

export async function fetchNotifications(userId: string): Promise<AppNotification[]> {
  const [{ data: rows, error }, { data: reads }] = await Promise.all([
    supabase
      .from('notifications')
      .select('id, user_id, title, body, image_url, is_read, created_at')
      .or(`user_id.is.null,user_id.eq.${userId}`)
      .order('created_at', { ascending: false })
      .limit(100),
    supabase.from('notification_reads').select('notification_id').eq('user_id', userId),
  ]);
  if (error) throw error;
  const readIds = new Set((reads ?? []).map((r) => r.notification_id));
  return (rows ?? []).map((n) => ({
    id: n.id,
    title: n.title,
    message: n.body,
    image: n.image_url,
    createdAt: n.created_at,
    broadcast: n.user_id === null,
    isRead: n.user_id === null ? readIds.has(n.id) : n.is_read,
  }));
}

export async function markNotificationRead(n: AppNotification, userId: string) {
  if (n.broadcast) {
    await supabase
      .from('notification_reads')
      .upsert({ user_id: userId, notification_id: n.id }, { onConflict: 'user_id,notification_id' });
  } else {
    await supabase.from('notifications').update({ is_read: true }).eq('id', n.id);
  }
}

export function timeAgo(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'şimdi';
  if (min < 60) return `${min} dk önce`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} saat önce`;
  return `${Math.floor(hr / 24)} gün önce`;
}
