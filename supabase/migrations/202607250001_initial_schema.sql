-- Mvland initial schema. Apply in Supabase SQL Editor or with `supabase db push`.

create extension if not exists pgcrypto;

create type public.song_category as enum (
  'male', 'female', 'group',
  'taiwanese', 'japanese', 'western', 'other'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[A-Za-z0-9_]{3,30}$'),
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.songs (
  id uuid primary key default gen_random_uuid(),
  legacy_id integer unique,
  owner_id uuid references public.profiles(id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 120),
  singer text not null check (char_length(singer) between 1 and 120),
  category public.song_category not null default 'other',
  youtube_id text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  lyrics text,
  description text,
  views bigint not null default 0 check (views >= 0),
  favorites_count integer not null default 0 check (favorites_count >= 0),
  comments_count integer not null default 0 check (comments_count >= 0),
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  song_id uuid not null references public.songs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, song_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 500),
  created_at timestamptz not null default now(),
  unique (song_id, reporter_id)
);

create index songs_published_created_idx on public.songs (published_at desc) where is_published;
create index songs_category_published_idx on public.songs (category, published_at desc) where is_published;
create index comments_song_created_idx on public.comments (song_id, created_at desc);

create function public.set_updated_at() returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger songs_set_updated_at before update on public.songs
for each row execute function public.set_updated_at();
create trigger comments_set_updated_at before update on public.comments
for each row execute function public.set_updated_at();

create function public.create_profile_for_new_user() returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), 'member_' || substr(new.id::text, 1, 8)),
    nullif(new.raw_user_meta_data ->> 'display_name', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.songs enable row level security;
alter table public.comments enable row level security;
alter table public.favorites enable row level security;
alter table public.reports enable row level security;

create policy "Public profiles are readable" on public.profiles for select using (true);
create policy "Users create only their profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users update only their profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Published songs are readable" on public.songs for select using (is_published or (select auth.uid()) = owner_id);
create policy "Users submit their own songs" on public.songs for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Users update their own songs" on public.songs for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "Users delete their own songs" on public.songs for delete to authenticated using ((select auth.uid()) = owner_id);

create policy "Comments on published songs are readable" on public.comments for select using (
  exists (select 1 from public.songs where songs.id = comments.song_id and songs.is_published)
);
create policy "Users create their own comments" on public.comments for insert to authenticated with check ((select auth.uid()) = author_id);
create policy "Users update their own comments" on public.comments for update to authenticated using ((select auth.uid()) = author_id) with check ((select auth.uid()) = author_id);
create policy "Users delete their own comments" on public.comments for delete to authenticated using ((select auth.uid()) = author_id);

create policy "Users read their own favorites" on public.favorites for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users create their own favorites" on public.favorites for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users delete their own favorites" on public.favorites for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Users create their own reports" on public.reports for insert to authenticated with check ((select auth.uid()) = reporter_id);
create policy "Users read their own reports" on public.reports for select to authenticated using ((select auth.uid()) = reporter_id);
