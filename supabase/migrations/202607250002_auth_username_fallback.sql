-- Keep the automatic profile trigger safe when a requested username is already taken.
create or replace function public.create_profile_for_new_user() returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  requested_username text := nullif(new.raw_user_meta_data ->> 'username', '');
  profile_username text;
begin
  if requested_username ~ '^[A-Za-z0-9_]{3,30}$'
     and not exists (select 1 from public.profiles where username = requested_username) then
    profile_username := requested_username;
  else
    profile_username := 'member_' || substr(new.id::text, 1, 8);
  end if;

  insert into public.profiles (id, username, display_name)
  values (new.id, profile_username, nullif(new.raw_user_meta_data ->> 'display_name', ''));
  return new;
end;
$$;
