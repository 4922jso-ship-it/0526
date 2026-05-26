-- Supabase schema for the assignments sharing platform
-- Create the assignments table
create extension if not exists "uuid-ossp";

create table if not exists assignments (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text not null,
  link text not null,
  author_email text,
  created_at timestamp with time zone default now()
);

-- Enable row level security
alter table assignments enable row level security;

-- Allow any authenticated user to select all assignments
create policy "Allow select for authenticated users"
  on assignments
  for select
  using (auth.role() = 'authenticated');

-- Allow users to insert assignments using their own email
create policy "Allow insert for authenticated users"
  on assignments
  for insert
  with check (auth.role() = 'authenticated' and author_email = auth.email());

-- Allow users to update or delete only their own assignments
create policy "Allow update/delete for owner"
  on assignments
  for update, delete
  using (author_email = auth.email())
  with check (author_email = auth.email());
