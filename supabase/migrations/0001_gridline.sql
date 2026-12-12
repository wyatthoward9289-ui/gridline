-- Gridline online database.
-- Reference data (schools, rankings, playoff games) is readable by everyone.
-- Accounts, game chat, coach verification, verified scores and team alerts sit behind sign-in,
-- with row level security so people can only change what they own.
-- No personal info about minors: profiles hold a display name, a role and a home school only,
-- and every account confirms it belongs to an adult (18+).

create extension if not exists pgcrypto with schema extensions;

-- ── Reference data ───────────────────────────────────────────────────────────

create table public.schools (
  id text primary key,
  name text not null,
  mascot text,
  city text,
  state text not null,
  kind text,
  data jsonb not null,                 -- full school record (colors, titles, adult alumni, sources)
  updated_at timestamptz not null default now()
);

create table public.rank_sources (
  key text primary key,
  label text not null,
  url text not null,
  scope text not null check (scope in ('National', 'State', 'Regional')),
  date text not null,
  short text,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table public.rankings (
  list_key text not null references public.rank_sources (key) on delete cascade,
  school_id text not null references public.schools (id) on delete cascade,
  rank int not null check (rank > 0),
  record text,
  updated_at timestamptz not null default now(),
  primary key (list_key, school_id)
);
create index rankings_school_idx on public.rankings (school_id);

create table public.playoff_games (
  id text primary key,
  bracket_id text not null,
  bracket_label text not null,
  round text not null,
  sort int not null default 0,
  team_a text not null,
  team_b text not null,
  rec_a text,
  rec_b text,
  school_a text references public.schools (id),
  school_b text references public.schools (id),
  score_a int,
  score_b int,
  ot boolean not null default false,
  status text not null default 'scheduled' check (status in ('scheduled', 'live', 'final')),
  game_when text,
  site text,
  verified_by_name text,
  verified_at timestamptz,
  updated_at timestamptz not null default now()
);

-- ── Accounts ─────────────────────────────────────────────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 30),
  role text not null default 'Fan' check (role in ('Fan', 'Coach', 'Scout', 'Parent', 'Alum')),
  home_school text references public.schools (id),
  adult_confirmed boolean not null default false,
  is_admin boolean not null default false,
  coach_school text references public.schools (id),
  coach_title text,
  created_at timestamptz not null default now()
);

-- People may edit only their own name, role and home school; admin and coach fields are set by functions below.
revoke update on public.profiles from anon, authenticated;
grant update (display_name, role, home_school) on public.profiles to authenticated;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce((new.raw_user_meta_data ->> 'adult_confirmed')::boolean, false) is not true then
    raise exception 'Gridline accounts are for adults (18+) only';
  end if;
  insert into public.profiles (id, display_name, role, home_school, adult_confirmed)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'Fan'), 30),
    case when new.raw_user_meta_data ->> 'role' in ('Fan', 'Coach', 'Scout', 'Parent', 'Alum') then new.raw_user_meta_data ->> 'role' else 'Fan' end,
    (select id from public.schools where id = new.raw_user_meta_data ->> 'home_school'),
    true
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.coach_school() returns text
language sql stable security definer set search_path = public as $$
  select coach_school from public.profiles where id = auth.uid()
$$;

-- One-time code that turns the app owner's account into the admin (the code's hash only is stored).
create table public.admin_codes (code_hash text primary key, used_by uuid, used_at timestamptz);

create or replace function public.claim_admin(code text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare h text := encode(digest(upper(trim(code)), 'sha256'), 'hex');
begin
  if auth.uid() is null then return false; end if;
  update public.admin_codes set used_by = auth.uid(), used_at = now() where code_hash = h and used_by is null;
  if not found then return false; end if;
  update public.profiles set is_admin = true where id = auth.uid();
  return true;
end $$;

-- ── Coach verification ───────────────────────────────────────────────────────

create table public.coach_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  display_name text not null default '',
  school_id text not null references public.schools (id),
  title text not null check (char_length(title) between 2 and 40),
  note text check (char_length(note) <= 300),
  status text not null default 'pending' check (status in ('pending', 'approved', 'denied')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create or replace function public.fill_request_name() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  new.status := 'pending';
  new.display_name := (select display_name from public.profiles where id = auth.uid());
  return new;
end $$;
create trigger coach_requests_fill before insert on public.coach_requests
for each row execute function public.fill_request_name();

create or replace function public.review_coach(request_id bigint, approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare r public.coach_requests;
begin
  if not public.is_admin() then raise exception 'Only the Gridline admin can review coaches'; end if;
  update public.coach_requests set status = case when approve then 'approved' else 'denied' end, reviewed_at = now()
  where id = request_id returning * into r;
  if approve and r.id is not null then
    update public.profiles set coach_school = r.school_id, coach_title = r.title, role = 'Coach' where id = r.user_id;
  end if;
end $$;

create or replace function public.remove_coach(target uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Only the Gridline admin can remove coaches'; end if;
  update public.profiles set coach_school = null, coach_title = null where id = target;
end $$;

-- ── Live game chat ───────────────────────────────────────────────────────────

create table public.game_chat (
  id bigint generated always as identity primary key,
  game_id text not null,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  display_name text not null default '',
  is_coach boolean not null default false,
  body text not null check (char_length(body) between 1 and 280),
  created_at timestamptz not null default now()
);
create index game_chat_game_idx on public.game_chat (game_id, created_at);

create or replace function public.fill_chat_name() returns trigger
language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = auth.uid();
  new.user_id := auth.uid();
  new.display_name := p.display_name;
  new.is_coach := p.coach_school is not null;
  -- Simple flood guard: at most 5 messages per 10 seconds per person.
  if (select count(*) from public.game_chat where user_id = auth.uid() and created_at > now() - interval '10 seconds') >= 5 then
    raise exception 'Slow down a little';
  end if;
  return new;
end $$;
create trigger game_chat_fill before insert on public.game_chat
for each row execute function public.fill_chat_name();

-- ── Coach-verified scores ────────────────────────────────────────────────────

create table public.score_reports (
  id bigint generated always as identity primary key,
  game_id text not null references public.playoff_games (id) on delete cascade,
  score_a int not null check (score_a between 0 and 200),
  score_b int not null check (score_b between 0 and 200),
  ot boolean not null default false,
  status text not null check (status in ('live', 'final')),
  reported_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now()
);

create or replace function public.can_report(gid text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.playoff_games g
    where g.id = gid and public.coach_school() is not null and public.coach_school() in (g.school_a, g.school_b)
  )
$$;

create or replace function public.apply_score_report() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.playoff_games set
    score_a = new.score_a, score_b = new.score_b, ot = new.ot, status = new.status,
    verified_by_name = (select display_name || coalesce(' (' || coach_title || ')', '') from public.profiles where id = new.reported_by),
    verified_at = now(), updated_at = now()
  where id = new.game_id;
  return new;
end $$;
create trigger score_reports_apply after insert on public.score_reports
for each row execute function public.apply_score_report();

-- ── Team alerts ──────────────────────────────────────────────────────────────

create table public.team_alerts (
  id bigint generated always as identity primary key,
  school_id text not null references public.schools (id),
  kind text not null default 'news' check (kind in ('news', 'schedule', 'weather', 'score', 'tickets')),
  title text not null check (char_length(title) between 2 and 80),
  body text check (char_length(body) <= 500),
  posted_by uuid not null default auth.uid() references public.profiles (id),
  poster_name text not null default '',
  created_at timestamptz not null default now()
);
create index team_alerts_school_idx on public.team_alerts (school_id, created_at desc);

create or replace function public.fill_alert_name() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.posted_by := auth.uid();
  new.poster_name := (select display_name || coalesce(' · ' || coach_title, '') from public.profiles where id = auth.uid());
  return new;
end $$;
create trigger team_alerts_fill before insert on public.team_alerts
for each row execute function public.fill_alert_name();

-- ── Row level security ───────────────────────────────────────────────────────

alter table public.schools enable row level security;
alter table public.rank_sources enable row level security;
alter table public.rankings enable row level security;
alter table public.playoff_games enable row level security;
alter table public.profiles enable row level security;
alter table public.admin_codes enable row level security;
alter table public.coach_requests enable row level security;
alter table public.game_chat enable row level security;
alter table public.score_reports enable row level security;
alter table public.team_alerts enable row level security;

create policy "anyone reads schools" on public.schools for select using (true);
create policy "anyone reads rank sources" on public.rank_sources for select using (true);
create policy "anyone reads rankings" on public.rankings for select using (true);
create policy "anyone reads playoff games" on public.playoff_games for select using (true);

create policy "see own profile" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "edit own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "see own or all as admin" on public.coach_requests for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "ask to be verified" on public.coach_requests for insert to authenticated with check (true);

create policy "anyone reads chat" on public.game_chat for select using (true);
create policy "signed in can chat" on public.game_chat for insert to authenticated with check (true);
create policy "delete own chat" on public.game_chat for delete to authenticated using (user_id = auth.uid() or public.is_admin());

create policy "anyone reads score reports" on public.score_reports for select using (true);
create policy "verified coaches report" on public.score_reports for insert to authenticated with check (public.can_report(game_id));

create policy "anyone reads alerts" on public.team_alerts for select using (true);
create policy "verified coaches post alerts" on public.team_alerts for insert to authenticated
  with check (public.is_admin() or school_id = public.coach_school());
create policy "delete own alerts" on public.team_alerts for delete to authenticated using (posted_by = auth.uid() or public.is_admin());

-- Functions people may call from the app.
revoke execute on function public.claim_admin(text), public.review_coach(bigint, boolean), public.remove_coach(uuid) from public, anon;
grant execute on function public.claim_admin(text), public.review_coach(bigint, boolean), public.remove_coach(uuid) to authenticated;

-- ── Realtime ─────────────────────────────────────────────────────────────────

alter publication supabase_realtime add table public.game_chat, public.playoff_games, public.team_alerts;
