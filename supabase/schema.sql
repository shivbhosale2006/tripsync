create extension if not exists "pgcrypto";

create type public.trip_member_role as enum ('owner', 'admin', 'member');
create type public.person_type as enum ('user', 'expense_only');
create type public.edit_mode as enum ('admins', 'everyone');
create type public.expense_edit_mode as enum ('creator', 'admins', 'everyone');
create type public.day_theme as enum ('beach', 'forest', 'city', 'theme_park', 'food', 'nightlife', 'relax', 'adventure', 'travel', 'custom');
create type public.theme_source as enum ('manual', 'auto');
create type public.comment_target_type as enum ('itinerary_item', 'list_item', 'announcement', 'expense');
create type public.reaction_target_type as enum ('itinerary_item', 'list_item', 'announcement', 'expense');
create type public.list_type as enum ('personal', 'group');
create type public.share_type as enum ('equal', 'custom');
create type public.settlement_status as enum ('pending', 'paid');
create type public.attachment_target_type as enum ('itinerary_item', 'expense', 'announcement', 'list_item');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  destination text not null,
  start_date date not null,
  end_date date not null,
  currency text not null default 'AUD',
  cover_image_url text,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  constraint trips_date_order check (end_date >= start_date)
);

create table public.trip_members (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.trip_member_role not null default 'member',
  joined_at timestamptz not null default now(),
  unique (trip_id, user_id)
);

create table public.trip_people (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  display_name text not null,
  person_type public.person_type not null default 'user',
  managed_by_user_id uuid references public.profiles(id) on delete set null,
  avatar_url text,
  created_at timestamptz not null default now(),
  unique (trip_id, user_id)
);

create table public.trip_permissions (
  trip_id uuid primary key references public.trips(id) on delete cascade,
  itinerary_edit_mode public.edit_mode not null default 'admins',
  announcement_post_mode public.edit_mode not null default 'admins',
  group_list_edit_mode public.edit_mode not null default 'everyone',
  expense_add_mode public.edit_mode not null default 'everyone',
  expense_edit_mode public.expense_edit_mode not null default 'creator',
  updated_at timestamptz not null default now()
);

create table public.trip_days (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  trip_date date not null,
  day_index integer not null,
  theme public.day_theme not null default 'travel',
  theme_source public.theme_source not null default 'manual',
  created_at timestamptz not null default now(),
  unique (trip_id, trip_date),
  unique (trip_id, day_index)
);

create table public.itinerary_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  trip_day_id uuid not null references public.trip_days(id) on delete cascade,
  title text not null,
  description text,
  location_name text,
  latitude double precision,
  longitude double precision,
  start_time time,
  end_time time,
  estimated_cost numeric(12, 2),
  booking_url text,
  created_by uuid not null references public.profiles(id) on delete cascade,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lists (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  owner_user_id uuid references public.profiles(id) on delete cascade,
  list_type public.list_type not null,
  title text not null,
  created_at timestamptz not null default now(),
  unique (trip_id, owner_user_id, list_type, title)
);

create table public.list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists(id) on delete cascade,
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null,
  notes text,
  is_done boolean not null default false,
  assigned_to_person_id uuid references public.trip_people(id) on delete set null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null,
  amount numeric(12, 2) not null check (amount >= 0),
  currency text not null default 'AUD',
  paid_by_person_id uuid not null references public.trip_people(id) on delete restrict,
  expense_date date not null default current_date,
  category text,
  notes text,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.expense_participants (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.expenses(id) on delete cascade,
  person_id uuid not null references public.trip_people(id) on delete cascade,
  share_type public.share_type not null default 'equal',
  share_amount numeric(12, 2),
  created_at timestamptz not null default now(),
  unique (expense_id, person_id)
);

create table public.settlements (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  from_person_id uuid not null references public.trip_people(id) on delete cascade,
  to_person_id uuid not null references public.trip_people(id) on delete cascade,
  amount numeric(12, 2) not null check (amount >= 0),
  currency text not null default 'AUD',
  status public.settlement_status not null default 'pending',
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  constraint settlements_different_people check (from_person_id <> to_person_id)
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null,
  body text,
  is_pinned boolean not null default false,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  target_type public.comment_target_type not null,
  target_id uuid not null,
  body text not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reactions (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  target_type public.reaction_target_type not null,
  target_id uuid not null,
  emoji text not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (target_type, target_id, emoji, created_by)
);

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  target_type public.attachment_target_type not null,
  target_id uuid not null,
  file_name text not null,
  file_type text,
  file_size bigint,
  storage_path text not null,
  uploaded_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.weather_cache (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  itinerary_item_id uuid not null references public.itinerary_items(id) on delete cascade,
  forecast_time timestamptz not null,
  temperature numeric(5, 2),
  weather_code integer,
  rain_probability integer,
  uv_index numeric(5, 2),
  wind_speed numeric(6, 2),
  advice text,
  fetched_at timestamptz not null default now(),
  unique (itinerary_item_id, forecast_time)
);

create table public.trip_invites (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  invite_code text not null unique,
  created_by uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz,
  max_uses integer,
  use_count integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index trip_members_user_id_idx on public.trip_members(user_id);
create index trip_people_trip_id_idx on public.trip_people(trip_id);
create index trip_days_trip_id_idx on public.trip_days(trip_id);
create index itinerary_items_trip_day_id_idx on public.itinerary_items(trip_day_id);
create index list_items_list_id_idx on public.list_items(list_id);
create index expenses_trip_id_idx on public.expenses(trip_id);
create index expense_participants_expense_id_idx on public.expense_participants(expense_id);
create index announcements_trip_id_idx on public.announcements(trip_id);
create index comments_target_idx on public.comments(target_type, target_id);
create index reactions_target_idx on public.reactions(target_type, target_id);
create index attachments_target_idx on public.attachments(target_type, target_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

create trigger trips_set_updated_at before update on public.trips
for each row execute function public.set_updated_at();

create trigger itinerary_items_set_updated_at before update on public.itinerary_items
for each row execute function public.set_updated_at();

create trigger list_items_set_updated_at before update on public.list_items
for each row execute function public.set_updated_at();

create trigger expenses_set_updated_at before update on public.expenses
for each row execute function public.set_updated_at();

create trigger announcements_set_updated_at before update on public.announcements
for each row execute function public.set_updated_at();

create trigger comments_set_updated_at before update on public.comments
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    avatar_url = excluded.avatar_url,
    updated_at = now();

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_trip_member(target_trip_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.trip_members tm
    where tm.trip_id = target_trip_id
      and tm.user_id = auth.uid()
  );
$$;

create or replace function public.is_trip_admin(target_trip_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.trip_members tm
    where tm.trip_id = target_trip_id
      and tm.user_id = auth.uid()
      and tm.role in ('owner', 'admin')
  );
$$;

alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.trip_people enable row level security;
alter table public.trip_permissions enable row level security;
alter table public.trip_days enable row level security;
alter table public.itinerary_items enable row level security;
alter table public.lists enable row level security;
alter table public.list_items enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_participants enable row level security;
alter table public.settlements enable row level security;
alter table public.announcements enable row level security;
alter table public.comments enable row level security;
alter table public.reactions enable row level security;
alter table public.attachments enable row level security;
alter table public.weather_cache enable row level security;
alter table public.trip_invites enable row level security;

create policy "Users can read their profile" on public.profiles
for select using (id = auth.uid());

create policy "Users can update their profile" on public.profiles
for update using (id = auth.uid()) with check (id = auth.uid());

create policy "Members can read trips" on public.trips
for select using (public.is_trip_member(id));

create policy "Authenticated users can create trips" on public.trips
for insert with check (created_by = auth.uid());

create policy "Admins can update trips" on public.trips
for update using (public.is_trip_admin(id)) with check (public.is_trip_admin(id));

create policy "Admins can archive/delete trips" on public.trips
for delete using (public.is_trip_admin(id));

create policy "Members can read trip members" on public.trip_members
for select using (public.is_trip_member(trip_id));

create policy "Users can join/create own membership" on public.trip_members
for insert with check (user_id = auth.uid());

create policy "Admins can update trip members" on public.trip_members
for update using (public.is_trip_admin(trip_id)) with check (public.is_trip_admin(trip_id));

create policy "Admins can remove trip members" on public.trip_members
for delete using (public.is_trip_admin(trip_id));

create policy "Members can read trip people" on public.trip_people
for select using (public.is_trip_member(trip_id));

create policy "Members can add trip people" on public.trip_people
for insert with check (public.is_trip_member(trip_id));

create policy "Admins can update trip people" on public.trip_people
for update using (public.is_trip_admin(trip_id)) with check (public.is_trip_admin(trip_id));

create policy "Admins can delete trip people" on public.trip_people
for delete using (public.is_trip_admin(trip_id));

create policy "Members can read trip permissions" on public.trip_permissions
for select using (public.is_trip_member(trip_id));

create policy "Admins can manage trip permissions" on public.trip_permissions
for all using (public.is_trip_admin(trip_id)) with check (public.is_trip_admin(trip_id));

create policy "Members can read trip days" on public.trip_days
for select using (public.is_trip_member(trip_id));

create policy "Admins can manage trip days" on public.trip_days
for all using (public.is_trip_admin(trip_id)) with check (public.is_trip_admin(trip_id));

create policy "Members can read itinerary" on public.itinerary_items
for select using (public.is_trip_member(trip_id));

create policy "Members can create itinerary items" on public.itinerary_items
for insert with check (public.is_trip_member(trip_id) and created_by = auth.uid());

create policy "Members can update itinerary items" on public.itinerary_items
for update using (public.is_trip_member(trip_id)) with check (public.is_trip_member(trip_id));

create policy "Admins can delete itinerary items" on public.itinerary_items
for delete using (public.is_trip_admin(trip_id));

create policy "Members can read allowed lists" on public.lists
for select using (
  public.is_trip_member(trip_id)
  and (list_type = 'group' or owner_user_id = auth.uid())
);

create policy "Members can create lists" on public.lists
for insert with check (
  public.is_trip_member(trip_id)
  and (list_type = 'group' or owner_user_id = auth.uid())
);

create policy "Owners or admins can update lists" on public.lists
for update using (
  public.is_trip_admin(trip_id) or owner_user_id = auth.uid()
) with check (
  public.is_trip_admin(trip_id) or owner_user_id = auth.uid()
);

create policy "Owners or admins can delete lists" on public.lists
for delete using (public.is_trip_admin(trip_id) or owner_user_id = auth.uid());

create policy "Members can read allowed list items" on public.list_items
for select using (
  exists (
    select 1
    from public.lists l
    where l.id = list_id
      and public.is_trip_member(l.trip_id)
      and (l.list_type = 'group' or l.owner_user_id = auth.uid())
  )
);

create policy "Members can create allowed list items" on public.list_items
for insert with check (
  created_by = auth.uid()
  and exists (
    select 1
    from public.lists l
    where l.id = list_id
      and public.is_trip_member(l.trip_id)
      and (l.list_type = 'group' or l.owner_user_id = auth.uid())
  )
);

create policy "Members can update allowed list items" on public.list_items
for update using (
  exists (
    select 1
    from public.lists l
    where l.id = list_id
      and public.is_trip_member(l.trip_id)
      and (l.list_type = 'group' or l.owner_user_id = auth.uid())
  )
) with check (
  exists (
    select 1
    from public.lists l
    where l.id = list_id
      and public.is_trip_member(l.trip_id)
      and (l.list_type = 'group' or l.owner_user_id = auth.uid())
  )
);

create policy "Members can delete allowed list items" on public.list_items
for delete using (
  exists (
    select 1
    from public.lists l
    where l.id = list_id
      and public.is_trip_member(l.trip_id)
      and (l.list_type = 'group' or l.owner_user_id = auth.uid())
  )
);

create policy "Members can read expenses" on public.expenses
for select using (public.is_trip_member(trip_id));

create policy "Members can create expenses" on public.expenses
for insert with check (public.is_trip_member(trip_id) and created_by = auth.uid());

create policy "Creators or admins can update expenses" on public.expenses
for update using (created_by = auth.uid() or public.is_trip_admin(trip_id))
with check (created_by = auth.uid() or public.is_trip_admin(trip_id));

create policy "Creators or admins can delete expenses" on public.expenses
for delete using (created_by = auth.uid() or public.is_trip_admin(trip_id));

create policy "Members can read expense participants" on public.expense_participants
for select using (
  exists (
    select 1 from public.expenses e
    where e.id = expense_id and public.is_trip_member(e.trip_id)
  )
);

create policy "Members can manage expense participants" on public.expense_participants
for all using (
  exists (
    select 1 from public.expenses e
    where e.id = expense_id and public.is_trip_member(e.trip_id)
  )
) with check (
  exists (
    select 1 from public.expenses e
    where e.id = expense_id and public.is_trip_member(e.trip_id)
  )
);

create policy "Members can read settlements" on public.settlements
for select using (public.is_trip_member(trip_id));

create policy "Members can manage settlements" on public.settlements
for all using (public.is_trip_member(trip_id)) with check (public.is_trip_member(trip_id));

create policy "Members can read announcements" on public.announcements
for select using (public.is_trip_member(trip_id));

create policy "Members can create announcements" on public.announcements
for insert with check (public.is_trip_member(trip_id) and created_by = auth.uid());

create policy "Creators or admins can update announcements" on public.announcements
for update using (created_by = auth.uid() or public.is_trip_admin(trip_id))
with check (created_by = auth.uid() or public.is_trip_admin(trip_id));

create policy "Creators or admins can delete announcements" on public.announcements
for delete using (created_by = auth.uid() or public.is_trip_admin(trip_id));

create policy "Members can read comments" on public.comments
for select using (public.is_trip_member(trip_id));

create policy "Members can create comments" on public.comments
for insert with check (public.is_trip_member(trip_id) and created_by = auth.uid());

create policy "Creators can update comments" on public.comments
for update using (created_by = auth.uid()) with check (created_by = auth.uid());

create policy "Creators or admins can delete comments" on public.comments
for delete using (created_by = auth.uid() or public.is_trip_admin(trip_id));

create policy "Members can read reactions" on public.reactions
for select using (public.is_trip_member(trip_id));

create policy "Members can create reactions" on public.reactions
for insert with check (public.is_trip_member(trip_id) and created_by = auth.uid());

create policy "Users can delete own reactions" on public.reactions
for delete using (created_by = auth.uid());

create policy "Members can read attachments" on public.attachments
for select using (public.is_trip_member(trip_id));

create policy "Members can create attachments" on public.attachments
for insert with check (public.is_trip_member(trip_id) and uploaded_by = auth.uid());

create policy "Uploaders or admins can delete attachments" on public.attachments
for delete using (uploaded_by = auth.uid() or public.is_trip_admin(trip_id));

create policy "Members can read weather cache" on public.weather_cache
for select using (public.is_trip_member(trip_id));

create policy "Members can manage weather cache" on public.weather_cache
for all using (public.is_trip_member(trip_id)) with check (public.is_trip_member(trip_id));

create policy "Members can read trip invites" on public.trip_invites
for select using (public.is_trip_member(trip_id));

create policy "Admins can manage trip invites" on public.trip_invites
for all using (public.is_trip_admin(trip_id)) with check (public.is_trip_admin(trip_id));
