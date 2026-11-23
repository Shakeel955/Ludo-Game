-- Development schema. Do not apply to production without separate authorization.
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Player'
    check (char_length(btrim(display_name)) between 3 and 24 and display_name !~ '[[:cntrl:]]'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.profile_photos (
  user_id uuid primary key references public.profiles(user_id) on delete cascade,
  original_key text not null,
  thumbnail_key text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  version integer not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.profile_photos enable row level security;
-- No client mutations: profile endpoint validates/sanitizes before the service writes.
create policy profiles_own_read on public.profiles for select to authenticated
  using (user_id = auth.uid());
create policy photos_own_read on public.profile_photos for select to authenticated
  using (user_id = auth.uid());
revoke all on public.profiles, public.profile_photos from anon, authenticated;
grant select on public.profiles, public.profile_photos to authenticated;
grant all on public.profiles, public.profile_photos to service_role;
revoke all on public.profiles, public.profile_photos from anon;

create function public.create_player_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(user_id) values (new.id);
  return new;
end;
$$;
revoke execute on function public.create_player_profile() from public, anon, authenticated;
create trigger player_profile_after_signup after insert on auth.users
  for each row execute function public.create_player_profile();
insert into public.profiles(user_id) select id from auth.users on conflict do nothing;

-- Both buckets are private. Clients receive only short-lived approved thumbnail URLs.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('avatar-originals','avatar-originals',false,2097152,array['image/jpeg']),
       ('avatar-thumbnails','avatar-thumbnails',false,2097152,array['image/jpeg'])
on conflict (id) do nothing;
-- Deliberately no storage.objects client policy for either bucket.

create function public.save_player_profile(p_user_id uuid, p_name text,
  p_photo jsonb, p_remove boolean, p_expected integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare old_photo public.profile_photos; existing_version integer;
begin
  perform 1 from public.profiles where user_id = p_user_id for update;
  if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
  select * into old_photo from public.profile_photos where user_id = p_user_id;
  existing_version := coalesce(old_photo.version, 0);
  if (p_photo is not null or p_remove) and existing_version <> p_expected then
    raise exception 'STALE_PROFILE';
  end if;
  update public.profiles set display_name = btrim(p_name), updated_at = now()
    where user_id = p_user_id;
  if p_remove then
    delete from public.profile_photos where user_id = p_user_id;
  elsif p_photo is not null then
    insert into public.profile_photos(user_id,original_key,thumbnail_key,version)
      values(p_user_id,p_photo->>'original',p_photo->>'thumbnail',existing_version+1)
    on conflict (user_id) do update set original_key=excluded.original_key,
      thumbnail_key=excluded.thumbnail_key, status='pending',
      version=excluded.version, updated_at=now();
  end if;
  return case when p_remove or p_photo is not null then to_jsonb(old_photo) else null end;
end;
$$;
revoke execute on function public.save_player_profile(uuid,text,jsonb,boolean,integer)
  from public, anon, authenticated;
grant execute on function public.save_player_profile(uuid,text,jsonb,boolean,integer) to service_role;
