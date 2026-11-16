CREATE table profiles(
  id uuid PRIMARY KEY references auth.users(id) on delete cascade,
  display_name text,
  settings jsonb
);

alter table profiles enable row level security;

create policy "Users manage their own profile"
  on profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

CREATE table classes(
  id uuid PRIMARY KEY default gen_random_uuid(),
  code text not null,
  name text not null,
  color text,
  first_day date,
  last_day date,
  user_id uuid not null references auth.users (id) on delete cascade,
  unique (user_id, code)
);

alter table classes enable row level security;

create policy "Users manage their own classes"
  on classes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

CREATE table meetings(
  id uuid PRIMARY KEY default gen_random_uuid(),
  kind text not null,
  weekdays int[] not null,
  start_time time not null,
  end_time time not null,
  location text,
  class_id uuid not null references classes(id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade
);

alter table meetings enable row level security;

create policy "Users manage their own meetings"
  on meetings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

CREATE table activities(
  id uuid PRIMARY KEY default gen_random_uuid(),
  name text not null,
  weekdays int[],
  date date,
  start_time time not null,
  end_time time not null,
  color text,
  user_id uuid not null references auth.users (id) on delete cascade
);

alter table activities enable row level security;

create policy "Users manage their own activities"
  on activities for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

CREATE table assignments(
  id uuid PRIMARY KEY default gen_random_uuid(),
  class_id uuid references classes(id) on delete set null,
  title text not null,
  due_at timestamptz,
  est_hours numeric,
  source text,
  external_uid text,
  user_id uuid not null references auth.users (id) on delete cascade,
  type text,
  start_after date
);

alter table assignments enable row level security;

create policy "Users manage their own assignments."
  on assignments for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);