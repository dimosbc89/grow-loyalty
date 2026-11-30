-- Mini game (Yiayia's Meatball Catcher, 30 Nov 2026; docs/program-spec.md §3 "Mini game
-- prize"). Members play the brand site's game in the app; the server checks each finished
-- game (packages/core gameScoreProblem) and sends it to the site's shared leaderboard. When
-- a leaderboard period ends, the members in the prize places get a gift (kind 'game').
-- Every brand's project gets the tables; only a brand with `config.game.siteUrl` uses them.

-- ---------------------------------------------------------------------------
-- Game gifts: the prize, once per member and period, with the place won.
-- ---------------------------------------------------------------------------
alter table public.member_gifts drop constraint member_gifts_kind_check;
alter table public.member_gifts add constraint member_gifts_kind_check check (kind in ('welcome', 'game'));
alter table public.member_gifts add column game_period integer, add column game_rank smallint;
alter table public.member_gifts add constraint member_gift_game check (
  (kind = 'game') = (game_period is not null and game_rank is not null)
);
-- One welcome gift per member, ever (as before); one game gift per member and period.
drop index public.member_gifts_once;
create unique index member_gifts_once on public.member_gifts (member_id, kind) where kind = 'welcome';
create unique index member_gifts_game_once on public.member_gifts (member_id, game_period) where kind = 'game';

-- ---------------------------------------------------------------------------
-- Games played: one row per game, opened by the API when it starts (the server's clock
-- times it) and closed when its score comes in, counted or refused.
-- ---------------------------------------------------------------------------
create table public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands (id) on delete cascade,
  member_id uuid not null,
  started_at timestamptz not null,
  finished_at timestamptz,
  score integer check (score >= 0),
  -- Leaderboard period of the finish (core gamePeriodAt).
  period integer,
  status text not null default 'playing' check (status in ('playing', 'counted', 'refused')),
  -- core GameScoreProblem when refused.
  refusal text,
  -- The name sent to the shared leaderboard (the member's first name; erased with the account).
  leaderboard_name text check (char_length(leaderboard_name) <= 20),
  -- Place on the site's leaderboard right after it was sent (null when the site did not answer).
  site_rank integer,
  created_at timestamptz not null default now(),
  foreign key (member_id, brand_id) references public.members (id, brand_id),
  constraint game_session_finished check ((status = 'playing') = (finished_at is null)),
  constraint game_session_counted check (status <> 'counted' or (score is not null and period is not null))
);
-- Games a member started today (daily limit), and a period's counted games (prize matching).
create index game_sessions_member_started on public.game_sessions (member_id, started_at);
create index game_sessions_period on public.game_sessions (brand_id, period, leaderboard_name, score) where status = 'counted';

-- ---------------------------------------------------------------------------
-- Last copy of each period's shared leaderboard (the site's top list), kept by the
-- prizes job while the period runs; prizes are given from it once the period ends.
-- ---------------------------------------------------------------------------
create table public.game_leaderboards (
  brand_id uuid not null references public.brands (id) on delete cascade,
  period integer not null,
  top jsonb not null check (jsonb_typeof(top) = 'array'),
  taken_at timestamptz not null,
  prizes_given_at timestamptz,
  primary key (brand_id, period)
);

-- Server-only: the API reads and writes both with the service role.
revoke all on public.game_sessions from anon, authenticated;
revoke all on public.game_leaderboards from anon, authenticated;
alter table public.game_sessions enable row level security;
alter table public.game_leaderboards enable row level security;

-- A push to the members who won a prize (push v0.9 outbox).
alter table public.push_outbox drop constraint push_outbox_kind_check;
alter table public.push_outbox add constraint push_outbox_kind_check
  check (kind in ('earn', 'code_expired', 'points_expiring', 'message', 'game_prize'));
