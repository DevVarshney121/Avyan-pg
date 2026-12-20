-- Only a trusted database operator can grant or revoke admin access.
create table public.admin_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_members enable row level security;
revoke all on public.admin_members from anon, authenticated;
grant select on public.admin_members to authenticated;

create policy "Members can read their own membership"
  on public.admin_members for select to authenticated
  using ((select auth.uid()) = user_id);
