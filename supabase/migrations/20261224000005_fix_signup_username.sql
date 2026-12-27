-- Signup failed for a second user without a username (both became 'User'),
-- for names shorter than 3 or longer than 30 characters, and for providers
-- outside the profiles.auth_provider list.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := btrim(coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'username'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
    'user'));
  v_provider text := coalesce(new.raw_app_meta_data ->> 'provider', 'email');
begin
  v_name := btrim(left(v_name, 30));
  if char_length(v_name) < 3 then
    v_name := 'user';
  end if;
  if v_name = 'user' or exists (select 1 from public.profiles where username = v_name) then
    -- 17 characters + '_' + 12 from the user id stays within 30
    v_name := left(v_name, 17) || '_' || right(replace(new.id::text, '-', ''), 12);
  end if;
  if v_provider = 'azure' then
    v_provider := 'microsoft';
  elsif v_provider not in ('email', 'github', 'google', 'microsoft', 'discord') then
    v_provider := 'email';
  end if;

  insert into public.profiles (id, username, auth_provider, preferences)
  values (new.id, v_name, v_provider,
          '{"theme": "system", "notifications": true, "sound": true}'::jsonb);
  return new;
end;
$$;
