-- =====================================================================
-- Reddedilen görev teslimini yeniden gönderme
-- Kullanıcı yalnızca REDDEDİLMİŞ kendi teslimini, tekrar "pending" olarak
-- güncelleyebilir (yeni yöntem / yeni dekont). Onay vermek yine yalnızca yöneticide.
-- Supabase Dashboard > SQL Editor içinde bir kez çalıştırın.
-- =====================================================================

create policy "subs_resubmit_own" on public.task_submissions
  for update
  using (user_id = auth.uid() and status = 'rejected')
  with check (user_id = auth.uid() and status = 'pending' and reviewed_by is null);

-- Görev onayı, yeni görevler, sunucular ve duyurular mobil uygulamaya anında yansısın
alter publication supabase_realtime add table public.task_submissions, public.tasks, public.hosts, public.notifications;
