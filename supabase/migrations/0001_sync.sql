-- Sync storage for genshin-planner. Two shapes, matching how the app merges:
--
--   stock_events  append-only log ("+3 Philosophies of Equity"). Devices merge
--                 by union on (user_id, id); rows are never updated or deleted.
--   user_kv       small last-writer-wins values: UID, resin snapshot, and one
--                 row per character goal ("target:<character id>").
--
-- Every row belongs to auth.uid(); row-level security is the only thing that
-- separates accounts, so each table enables it and grants nothing else.

create table public.stock_events (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id         uuid        not null,
  item       text        not null check (char_length(item) between 1 and 64),
  delta      integer     not null check (delta between -9999 and 9999 and delta <> 0),
  at         bigint      not null,                      -- client time, ms since epoch
  -- Server order for incremental pulls ("everything after seq N").
  seq        bigint      generated always as identity,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index stock_events_user_seq on public.stock_events (user_id, seq);

create table public.user_kv (
  user_id    uuid    not null default auth.uid() references auth.users (id) on delete cascade,
  key        text    not null check (key ~ '^(uid|resin|target:[0-9]{8})$'),
  value      jsonb,                                     -- null = cleared (e.g. default goal)
  updated_at bigint  not null,                          -- client time, ms since epoch
  primary key (user_id, key),
  check (value is null or pg_column_size(value) <= 1024)
);

alter table public.stock_events enable row level security;
alter table public.user_kv      enable row level security;

create policy "own events: read"   on public.stock_events for select to authenticated using ((select auth.uid()) = user_id);
create policy "own events: append" on public.stock_events for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "own kv: read"   on public.user_kv for select to authenticated using ((select auth.uid()) = user_id);
create policy "own kv: insert" on public.user_kv for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own kv: update" on public.user_kv for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Anonymous visitors get nothing; signed-in users only what the policies allow.
revoke all on public.stock_events, public.user_kv from anon;
grant select, insert         on public.stock_events to authenticated;
grant select, insert, update on public.user_kv      to authenticated;
