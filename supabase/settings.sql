-- Add this after setup.sql. SharePoint URL is entered privately in the app by agency, not committed to GitHub.
create table if not exists public.studio_settings (
 id integer primary key default 1 check(id=1),
 sharepoint_url text not null default '',
 updated_at timestamptz not null default now()
);
alter table public.studio_settings enable row level security;
create policy "Members can read studio settings" on public.studio_settings for select to authenticated using (public.is_studio_member());
create policy "Agency can insert studio settings" on public.studio_settings for insert to authenticated with check(public.is_studio_agency());
create policy "Agency can update studio settings" on public.studio_settings for update to authenticated using(public.is_studio_agency()) with check(public.is_studio_agency());
insert into public.studio_settings(id) values(1) on conflict do nothing;
