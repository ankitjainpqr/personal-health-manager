create table if not exists public.health_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  water_ml integer not null default 2000 check (water_ml between 250 and 10000),
  sleep_hours numeric(4,1) not null default 8 check (sleep_hours between 0 and 24),
  exercise_minutes integer not null default 30 check (exercise_minutes between 0 and 1440),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint health_goals_one_row_per_user unique (user_id)
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  water_ml integer not null default 0 check (water_ml between 0 and 10000),
  sleep_hours numeric(4,1) not null default 0 check (sleep_hours between 0 and 24),
  exercise_minutes integer not null default 0 check (exercise_minutes between 0 and 1440),
  exercise_type text not null default '' check (char_length(exercise_type) <= 60),
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint habit_logs_one_row_per_user_per_day unique (user_id, log_date)
);

create index if not exists habit_logs_user_date_idx on public.habit_logs (user_id, log_date desc);

alter table public.health_goals enable row level security;
alter table public.habit_logs enable row level security;

grant select, insert, update, delete on public.health_goals to authenticated;
grant select, insert, update, delete on public.habit_logs to authenticated;

create policy "Users can read their own health goals"
  on public.health_goals for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can create their own health goals"
  on public.health_goals for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can update their own health goals"
  on public.health_goals for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users can delete their own health goals"
  on public.health_goals for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can read their own habit logs"
  on public.habit_logs for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can create their own habit logs"
  on public.habit_logs for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can update their own habit logs"
  on public.habit_logs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users can delete their own habit logs"
  on public.habit_logs for delete to authenticated
  using ((select auth.uid()) = user_id);
