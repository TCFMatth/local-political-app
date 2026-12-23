-- Run this in the Supabase SQL editor

create table if not exists user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  location text,
  notify boolean default false,
  updated_at timestamptz default now()
);

alter table user_settings enable row level security;

create policy "Users can manage their own settings"
  on user_settings
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
