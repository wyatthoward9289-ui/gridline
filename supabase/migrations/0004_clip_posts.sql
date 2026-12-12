-- Clips that people post by pasting a TikTok, YouTube or Hudl link. Everyone can see them; signed-in adults can post.
create table public.clip_posts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  display_name text not null default '',
  school_id text not null,
  tag text not null default 'Highlight' check (tag in ('Highlight', 'Edit', 'Camp', 'History', 'Hype')),
  caption text not null check (char_length(caption) between 1 and 220),
  source text not null check (source in ('youtube', 'tiktok', 'hudl')),
  url text not null check (char_length(url) <= 300 and url ~ '^https://([a-z0-9-]+\.)*(youtube\.com|youtu\.be|tiktok\.com|hudl\.com)/'),
  video_id text not null default '' check (char_length(video_id) <= 64),
  created_at timestamptz not null default now()
);
create index clip_posts_created_idx on public.clip_posts (created_at desc);

create or replace function public.fill_clip_post() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  new.display_name := (select display_name from public.profiles where id = auth.uid());
  new.created_at := now();
  -- Flood guard: at most 10 posts an hour per person.
  if (select count(*) from public.clip_posts where user_id = auth.uid() and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'You can post 10 clips an hour';
  end if;
  return new;
end $$;
create trigger clip_posts_fill before insert on public.clip_posts
for each row execute function public.fill_clip_post();

alter table public.clip_posts enable row level security;
create policy "anyone reads clip posts" on public.clip_posts for select using (true);
create policy "signed in can post clips" on public.clip_posts for insert to authenticated with check (true);
create policy "delete own clip posts" on public.clip_posts for delete to authenticated using (user_id = auth.uid() or public.is_admin());
alter publication supabase_realtime add table public.clip_posts;
