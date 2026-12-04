create table public.appointments (
  id bigint generated always as identity primary key,
  user_id text not null default auth.uid(),
  dog_name text not null check (length(dog_name) between 1 and 80),
  service text not null check (service in ('Bath & Brush', 'Full Groom', 'Nail Trim')),
  appointment_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.appointments enable row level security;

create policy "Owners read their appointments" on public.appointments
  for select to authenticated using (user_id = auth.uid());

create policy "Owners book appointments" on public.appointments
  for insert to authenticated with check (user_id = auth.uid());

create policy "Owners cancel their appointments" on public.appointments
  for delete to authenticated using (user_id = auth.uid());

grant select, insert, delete on public.appointments to authenticated;
