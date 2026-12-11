-- Run once in Supabase SQL Editor (free tier).
-- Keep this project private; publishable anon key is safe only with RLS enabled.
create extension if not exists pgcrypto;
create table if not exists public.studio_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('agency','client')),
  created_at timestamptz not null default now()
);
create or replace function public.is_studio_member()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.studio_members where user_id=auth.uid()) $$;
create or replace function public.is_studio_agency()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.studio_members where user_id=auth.uid() and role='agency') $$;
revoke all on function public.is_studio_member() from public;
revoke all on function public.is_studio_agency() from public;
grant execute on function public.is_studio_member() to authenticated;
grant execute on function public.is_studio_agency() to authenticated;
alter table public.studio_members enable row level security;
create policy "Members can see their own membership" on public.studio_members
for select to authenticated using (user_id=auth.uid());
create table if not exists public.studio_videos (
  video_id integer primary key check (video_id between 0 and 17),
  status text not null default 'Ready to film' check (status in ('Ready to film','Filming in progress','Footage submitted','Under review','Retake required','Editing in progress','Completed')),
  checks integer[] not null default '{}',
  script text not null default '',
  notes text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.studio_videos enable row level security;
create policy "Members read videos" on public.studio_videos for select to authenticated using (public.is_studio_member());
create policy "Members update progress" on public.studio_videos for update to authenticated using (public.is_studio_member()) with check (public.is_studio_member());
create policy "Agency inserts videos" on public.studio_videos for insert to authenticated with check (public.is_studio_agency());
insert into public.studio_videos(video_id) select generate_series(0,17) on conflict do nothing;
-- Protect approved scripts: only agency can change script or notes? Notes may be changed by both roles.
create or replace function public.guard_script_change()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.script is distinct from old.script and not public.is_studio_agency() then
  raise exception 'Only agency can change approved scripts';
 end if;
 new.updated_at=now();
 return new;
end $$;
create trigger guard_script_change before update on public.studio_videos
for each row execute function public.guard_script_change();
-- Assign agency/client access after users have registered and confirmed their emails.
-- In Supabase SQL Editor, replace the example addresses:
-- insert into public.studio_members(user_id,role)
-- select id,'agency' from auth.users where email='YOUR_AGENCY_EMAIL'
-- on conflict(user_id) do update set role=excluded.role;
-- insert into public.studio_members(user_id,role)
-- select id,'client' from auth.users where email='gerry@thekickcompany.com'
-- on conflict(user_id) do update set role=excluded.role;
-- Do not disable RLS. No anonymous access is permitted.
