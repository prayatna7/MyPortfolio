-- Create your user in Authentication > Users first, change the email below, then run all of this.
create table public.admins (user_id uuid primary key references auth.users);
alter table public.admins enable row level security;
create policy "see own" on public.admins for select using (user_id = auth.uid());
insert into public.admins select id from auth.users where email = 'prayatnabhandari5@gmail.com';

create table public.articles (
  id bigint generated always as identity primary key,
  title text not null, summary text not null, category text not null, body text not null,
  cover_url text, published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.articles enable row level security;
grant select on public.articles to anon, authenticated;
grant insert, update, delete on public.articles to authenticated;
grant select on public.admins to anon, authenticated;
create policy "read published" on public.articles for select using (published);
create policy "admin all" on public.articles for all to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()))
  with check (exists (select 1 from public.admins where user_id = auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('covers', 'covers', true, 2097152, array['image/jpeg','image/png','image/webp']);
create policy "admin uploads" on storage.objects for insert to authenticated
  with check (bucket_id = 'covers' and exists (select 1 from public.admins where user_id = auth.uid()));
