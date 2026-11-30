/**
 * Mini game (30 Nov 2026; docs/program-spec.md §3 "Mini game prize"): the brand site's
 * game, played in the member app. The server times each game (game/start → game/finish),
 * refuses scores the game can't reach (core gameScoreProblem), sends counted scores to the
 * site's shared leaderboard under the member's first name, and when a leaderboard period
 * ends gives the members in the prize places a gift (kind 'game').
 */
import {
  type LeaderboardRow,
  gamePeriodAt,
  gamePrizeExpiresAt,
  gameScoreProblem,
  leaderboardName,
  prizeRows,
} from '@grow-loyalty/core';
import { audit } from './internal/audit.js';
import { type Brand, loadBrand } from './internal/brand.js';
import * as input from './internal/input.js';
import { InputError } from './internal/input.js';
import { enqueuePush } from './internal/push.js';
import type postgres from 'postgres';
import { type Db, type Result, type Tx, fail } from './result.js';

/* -------------------------------------------------------------- the site */

/** The site's leaderboard as it answers (`/api/leaderboard`, and `/api/score` after a score). */
export interface SiteBoard {
  /** The site's period number, when it says (same numbering as core gamePeriodAt). */
  period: number | null;
  /** When the leaderboard resets, ms since 1970. */
  resetAt: number | null;
  /** Highest scores first. */
  top: LeaderboardRow[];
}

/** The brand site's leaderboard API. Every call answers null when the site can't be reached. */
export interface GameSite {
  submitScore(name: string, score: number): Promise<(SiteBoard & { rank: number | null }) | null>;
  leaderboard(): Promise<SiteBoard | null>;
}

const asBoard = (body: unknown): SiteBoard | null => {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  if (!Array.isArray(b.top)) return null;
  const top = b.top
    .filter((r): r is { name: string; score: number } => !!r && typeof r === 'object' && typeof (r as { name?: unknown }).name === 'string' && Number.isInteger((r as { score?: unknown }).score))
    .map((r) => ({ name: r.name.slice(0, 40), score: r.score }))
    .slice(0, 100);
  return {
    period: Number.isInteger(b.period) ? (b.period as number) : null,
    resetAt: typeof b.resetAt === 'number' && Number.isFinite(b.resetAt) ? b.resetAt : null,
    top,
  };
};

/** The real site: `POST {siteUrl}/api/score {name, score}` and `GET {siteUrl}/api/leaderboard` (5 s timeout). */
export function fetchGameSite(siteUrl: string, fetcher: typeof fetch = fetch): GameSite {
  const call = async (path: string, init?: RequestInit): Promise<unknown> => {
    try {
      const response = await fetcher(`${siteUrl}${path}`, { ...init, signal: AbortSignal.timeout(5000) });
      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  };
  return {
    async submitScore(name, score) {
      const body = await call('/api/score', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, score }),
      });
      const board = asBoard(body);
      if (!board) return null;
      const rank = (body as { rank?: unknown }).rank;
      return { ...board, rank: Number.isInteger(rank) ? (rank as number) : null };
    },
    async leaderboard() {
      return asBoard(await call('/api/leaderboard'));
    },
  };
}

/* ----------------------------------------------------------------- shared */

interface GameMember {
  id: string;
  brand_id: string;
  first_name: string | null;
}

async function callerMember(sql: Db | Tx, userId: string): Promise<GameMember | null> {
  const [member] = await sql<GameMember[]>`
    select id, brand_id, first_name from public.members where user_id = ${userId} and deleted_at is null
    order by created_at limit 1
  `;
  return member ?? null;
}

/** The game settings of a brand that has a game (config.game.siteUrl), else null. */
function siteUrlOf(brand: Brand): string | null {
  return brand.config.game.siteUrl ?? null;
}

/** Keep the last copy of the period's leaderboard (prizes are given from it when the period ends). */
async function keepBoard(sql: Db | Tx, brandId: string, period: number, top: LeaderboardRow[], now: Date): Promise<void> {
  await sql`
    insert into public.game_leaderboards (brand_id, period, top, taken_at)
    values (${brandId}, ${period}, ${sql.json(top as unknown as postgres.JSONValue)}, ${now})
    on conflict (brand_id, period) do update set top = excluded.top, taken_at = excluded.taken_at
    where public.game_leaderboards.prizes_given_at is null and public.game_leaderboards.taken_at <= excluded.taken_at
  `;
}

/** The member's counted games in a period (name and score as sent), best first. */
async function memberGames(sql: Db | Tx, memberId: string, period: number): Promise<{ leaderboard_name: string | null; score: number }[]> {
  return sql<{ leaderboard_name: string | null; score: number }[]>`
    select leaderboard_name, score from public.game_sessions
    where member_id = ${memberId} and period = ${period} and status = 'counted'
    order by score desc, finished_at
  `;
}

/** Leaderboard rows with `me` on the rows that are this member's games (one row per game). */
function markMine(top: LeaderboardRow[], mine: { leaderboard_name: string | null; score: number }[]): (LeaderboardRow & { me: boolean })[] {
  const left = [...mine];
  return top.map((row) => {
    const i = left.findIndex((g) => g.leaderboard_name === row.name && g.score === row.score);
    if (i < 0) return { ...row, me: false };
    left.splice(i, 1);
    return { ...row, me: true };
  });
}

export interface GamePrizeInfo {
  /** Places that win, and the prize reward (null when the brand gives no prize). */
  ranks: number;
  reward: { id: string; nameEl: string; nameEn: string } | null;
}

async function prizeInfo(sql: Db | Tx, brand: Brand): Promise<GamePrizeInfo> {
  const rewardId = brand.config.game.prizeRewardId;
  if (!rewardId || brand.config.game.prizeRanks === 0) return { ranks: 0, reward: null };
  const [r] = await sql<{ id: string; name_el: string; name_en: string }[]>`
    select id, name_el, name_en from public.rewards where id = ${rewardId} and brand_id = ${brand.id}
  `;
  return { ranks: brand.config.game.prizeRanks, reward: r ? { id: r.id, nameEl: r.name_el, nameEn: r.name_en } : null };
}

/* ------------------------------------------------------------ game/start */

export interface StartGameInput {
  callerUserId: string;
  now?: Date;
}

export type StartGameResult = Result<
  { sessionId: string; period: number; resetAt: string },
  'invalid_input' | 'member_not_found' | 'not_configured' | 'game_limit'
>;

/** game/start: the member starts a game; the server's clock times it from now. */
export async function startGame(sql: Db, raw: StartGameInput): Promise<StartGameResult> {
  const parsed = input.parseInput(() => ({ callerUserId: input.uuid(raw.callerUserId, 'callerUserId'), now: input.now(raw.now) }));
  if ('failure' in parsed) return parsed.failure;
  const { callerUserId, now } = parsed.input;
  return sql.begin(async (tx) => {
    const member = await callerMember(tx, callerUserId);
    if (!member) return fail('member_not_found');
    const brand = await loadBrand(tx, member.brand_id);
    if (!siteUrlOf(brand)) return fail('not_configured', 'This brand has no game');
    // One start at a time per member (the daily count below must see the others).
    await tx`select id from public.members where id = ${member.id} for update`;
    const [today] = await tx<{ count: number }[]>`
      select count(*)::int as count from public.game_sessions
      where member_id = ${member.id} and started_at > ${new Date(now.getTime() - 86_400_000)}
    `;
    if ((today?.count ?? 0) >= brand.config.game.maxGamesPerDay) return fail('game_limit', 'Enough games for today');
    const [row] = await tx<{ id: string }[]>`
      insert into public.game_sessions (brand_id, member_id, started_at) values (${brand.id}, ${member.id}, ${now}) returning id
    `;
    const p = gamePeriodAt(now, brand.config);
    return { ok: true as const, sessionId: row!.id, period: p.period, resetAt: p.resetAt.toISOString() };
  });
}

/* ----------------------------------------------------------- game/finish */

export interface FinishGameInput {
  callerUserId: string;
  sessionId: string;
  score: number;
  now?: Date;
}

export interface FinishedGame {
  /** False when the score was refused (too high for the time played, too short or too long a game). */
  counted: boolean;
  refusal: string | null;
  score: number;
  /** The member's best counted score this period (null before any). */
  best: number | null;
  /** The name the member appears under on the leaderboard. */
  name: string;
  /** Place on the shared leaderboard after this score (null if the site did not say). */
  rank: number | null;
  period: number;
  resetAt: string;
  /** The shared leaderboard (null when the site can't be reached). */
  top: (LeaderboardRow & { me: boolean })[] | null;
  prize: GamePrizeInfo;
}

export type FinishGameResult = Result<FinishedGame, 'invalid_input' | 'member_not_found' | 'not_configured' | 'not_found' | 'already_used'>;

/**
 * game/finish: the score of a game started with game/start. Counted scores go to the
 * site's leaderboard; a refused one is kept (with the reason) and not sent. Each game
 * finishes once.
 */
export async function finishGame(sql: Db, raw: FinishGameInput, siteFor: (siteUrl: string) => GameSite = fetchGameSite): Promise<FinishGameResult> {
  const parsed = input.parseInput(() => {
    if (!Number.isInteger(raw.score) || raw.score < 0 || raw.score > 10_000_000) throw new InputError('score must be a whole number from 0');
    return { callerUserId: input.uuid(raw.callerUserId, 'callerUserId'), sessionId: input.uuid(raw.sessionId, 'sessionId'), score: raw.score, now: input.now(raw.now) };
  });
  if ('failure' in parsed) return parsed.failure;
  const i = parsed.input;

  const closed = await sql.begin(async (tx) => {
    const member = await callerMember(tx, i.callerUserId);
    if (!member) return fail('member_not_found');
    const brand = await loadBrand(tx, member.brand_id);
    const siteUrl = siteUrlOf(brand);
    if (!siteUrl) return fail('not_configured', 'This brand has no game');
    const [session] = await tx<{ id: string; started_at: Date; status: string }[]>`
      select id, started_at, status from public.game_sessions where id = ${i.sessionId} and member_id = ${member.id} for update
    `;
    if (!session) return fail('not_found', 'No such game');
    if (session.status !== 'playing') return fail('already_used', 'This game is already finished');
    const problem = gameScoreProblem(i.score, session.started_at, i.now, brand.config);
    const period = gamePeriodAt(i.now, brand.config);
    const name = leaderboardName(member.first_name);
    await tx`
      update public.game_sessions
      set finished_at = ${i.now}, score = ${i.score}, period = ${period.period},
          status = ${problem ? 'refused' : 'counted'}, refusal = ${problem}, leaderboard_name = ${problem ? null : name}
      where id = ${session.id}
    `;
    return { ok: true as const, member, brand, siteUrl, problem, period, name };
  });
  if (!closed.ok) return closed;
  const { member, brand, siteUrl, problem, period, name } = closed;

  // Outside the transaction: the site may be slow; the game is already recorded.
  const site = siteFor(siteUrl);
  let rank: number | null = null;
  let board: SiteBoard | null;
  if (!problem) {
    const answer = await site.submitScore(name, i.score);
    board = answer;
    rank = answer?.rank ?? null;
    if (rank !== null) await sql`update public.game_sessions set site_rank = ${rank} where id = ${i.sessionId}`;
  } else {
    board = await site.leaderboard();
  }
  const boardPeriod = board?.period ?? period.period;
  if (board && boardPeriod === period.period) await keepBoard(sql, brand.id, boardPeriod, board.top, i.now);
  const mine = await memberGames(sql, member.id, period.period);
  return {
    ok: true,
    counted: !problem,
    refusal: problem,
    score: i.score,
    best: mine[0]?.score ?? null,
    name,
    rank,
    period: period.period,
    resetAt: new Date(board?.resetAt ?? period.resetAt.getTime()).toISOString(),
    top: board ? markMine(board.top, mine) : null,
    prize: await prizeInfo(sql, brand),
  };
}

/* ------------------------------------------------------ game/leaderboard */

export interface GameLeaderboardInput {
  callerUserId: string;
  now?: Date;
}

export type GameLeaderboardResult = Result<
  {
    period: number;
    resetAt: string;
    top: (LeaderboardRow & { me: boolean })[] | null;
    best: number | null;
    name: string;
    gamesLeftToday: number;
    prize: GamePrizeInfo;
  },
  'invalid_input' | 'member_not_found' | 'not_configured'
>;

/** game/leaderboard: the shared leaderboard (this member's rows marked), their best this period, the prize. */
export async function gameLeaderboard(sql: Db, raw: GameLeaderboardInput, siteFor: (siteUrl: string) => GameSite = fetchGameSite): Promise<GameLeaderboardResult> {
  const parsed = input.parseInput(() => ({ callerUserId: input.uuid(raw.callerUserId, 'callerUserId'), now: input.now(raw.now) }));
  if ('failure' in parsed) return parsed.failure;
  const { callerUserId, now } = parsed.input;
  const member = await callerMember(sql, callerUserId);
  if (!member) return fail('member_not_found');
  const brand = await loadBrand(sql, member.brand_id);
  const siteUrl = siteUrlOf(brand);
  if (!siteUrl) return fail('not_configured', 'This brand has no game');
  const period = gamePeriodAt(now, brand.config);
  const board = await siteFor(siteUrl).leaderboard();
  const boardPeriod = board?.period ?? period.period;
  if (board && boardPeriod === period.period) await keepBoard(sql, brand.id, boardPeriod, board.top, now);
  const mine = await memberGames(sql, member.id, period.period);
  const [today] = await sql<{ count: number }[]>`
    select count(*)::int as count from public.game_sessions
    where member_id = ${member.id} and started_at > ${new Date(now.getTime() - 86_400_000)}
  `;
  return {
    ok: true,
    period: period.period,
    resetAt: new Date(board?.resetAt ?? period.resetAt.getTime()).toISOString(),
    top: board ? markMine(board.top, mine) : null,
    best: mine[0]?.score ?? null,
    name: leaderboardName(member.first_name),
    gamesLeftToday: Math.max(0, brand.config.game.maxGamesPerDay - (today?.count ?? 0)),
    prize: await prizeInfo(sql, brand),
  };
}

/* ------------------------------------------------------ jobs/game-prizes */

/** One game in the member's own data copy (GDPR access). */
export interface GameHistoryRow {
  startedAt: string;
  finishedAt: string | null;
  score: number | null;
  status: 'playing' | 'counted' | 'refused';
  refusal: string | null;
  period: number | null;
  leaderboardName: string | null;
  siteRank: number | null;
}

export type GameHistoryResult = Result<{ games: GameHistoryRow[] }, 'invalid_input' | 'member_not_found'>;

/** game/history: every game the member played, for "Download my data" (game_sessions is API only). */
export async function gameHistory(sql: Db, raw: { callerUserId: string }): Promise<GameHistoryResult> {
  const parsed = input.parseInput(() => ({ callerUserId: input.uuid(raw.callerUserId, 'callerUserId') }));
  if ('failure' in parsed) return parsed.failure;
  const member = await callerMember(sql, parsed.input.callerUserId);
  if (!member) return fail('member_not_found');
  const rows = await sql<{ started_at: Date; finished_at: Date | null; score: number | null; status: GameHistoryRow['status']; refusal: string | null; period: number | null; leaderboard_name: string | null; site_rank: number | null }[]>`
    select started_at, finished_at, score, status, refusal, period, leaderboard_name, site_rank
    from public.game_sessions where member_id = ${member.id} and brand_id = ${member.brand_id}
    order by started_at
  `;
  return {
    ok: true,
    games: rows.map((r) => ({
      startedAt: r.started_at.toISOString(),
      finishedAt: r.finished_at?.toISOString() ?? null,
      score: r.score,
      status: r.status,
      refusal: r.refusal,
      period: r.period,
      leaderboardName: r.leaderboard_name,
      siteRank: r.site_rank,
    })),
  };
}

export interface GamePrizesInput {
  now?: Date;
}

export interface GamePrizesDone {
  ok: true;
  /** Leaderboards copied this run (brands whose site answered). */
  copied: number;
  /** Periods closed this run, and the gifts given. */
  periodsClosed: number;
  gifts: { memberId: string; period: number; rank: number; giftId: string }[];
}

/**
 * Job (every 5 minutes, all brands with a game): copy each site's leaderboard for the
 * running period; for every period that has ended, give the members in the prize places
 * of its last copy the prize gift (and a push), once. A prize row is a member's when one of
 * their counted games that period has the row's name and score (the earliest such game
 * when two do). Site players take places, not prizes.
 */
export async function gamePrizes(sql: Db, raw: GamePrizesInput = {}, siteFor: (siteUrl: string) => GameSite = fetchGameSite): Promise<GamePrizesDone> {
  const now = input.now(raw.now);
  const brandIds = (await sql<{ id: string }[]>`select id from public.brands where config -> 'game' ? 'siteUrl'`).map((b) => b.id);
  const done: GamePrizesDone = { ok: true, copied: 0, periodsClosed: 0, gifts: [] };
  for (const brandId of brandIds) {
    const brand = await loadBrand(sql, brandId);
    const siteUrl = siteUrlOf(brand);
    if (!siteUrl) continue;
    const current = gamePeriodAt(now, brand.config).period;
    const board = await siteFor(siteUrl).leaderboard();
    if (board && (board.period ?? current) === current) {
      await keepBoard(sql, brand.id, current, board.top, now);
      done.copied++;
    }
    const ended = await sql<{ period: number }[]>`
      select period from public.game_leaderboards
      where brand_id = ${brand.id} and period < ${current} and prizes_given_at is null
      order by period
    `;
    for (const { period } of ended) {
      const gifts = await sql.begin(async (tx) => closePeriod(tx, brand, period, now));
      done.periodsClosed++;
      done.gifts.push(...gifts);
    }
  }
  return done;
}

async function closePeriod(tx: Tx, brand: Brand, period: number, now: Date): Promise<GamePrizesDone['gifts']> {
  const [copy] = await tx<{ top: LeaderboardRow[]; prizes_given_at: Date | null }[]>`
    select top, prizes_given_at from public.game_leaderboards where brand_id = ${brand.id} and period = ${period} for update
  `;
  if (!copy || copy.prizes_given_at) return [];
  const given: GamePrizesDone['gifts'] = [];
  const rewardId = brand.config.game.prizeRewardId;
  const [reward] = rewardId ? await tx<{ id: string }[]>`select id from public.rewards where id = ${rewardId} and brand_id = ${brand.id}` : [];
  if (reward) {
    const taken = new Set<string>();
    for (const { row, rank } of prizeRows(copy.top, brand.config)) {
      const [game] = await tx<{ member_id: string }[]>`
        select s.member_id from public.game_sessions s
        join public.members m on m.id = s.member_id and m.deleted_at is null
        where s.brand_id = ${brand.id} and s.period = ${period} and s.status = 'counted'
          and s.leaderboard_name = ${row.name} and s.score = ${row.score}
          and not (s.member_id = any(${[...taken]}::uuid[]))
        order by s.finished_at
        limit 1
      `;
      if (!game) continue; // a site player's place
      taken.add(game.member_id);
      const [gift] = await tx<{ id: string }[]>`
        insert into public.member_gifts (brand_id, member_id, kind, reward_id, unlocked_at, expires_at, game_period, game_rank)
        values (${brand.id}, ${game.member_id}, 'game', ${reward.id}, ${now}, ${gamePrizeExpiresAt(now, brand.config)}, ${period}, ${rank})
        on conflict (member_id, game_period) where kind = 'game' do nothing
        returning id
      `;
      if (!gift) continue;
      given.push({ memberId: game.member_id, period, rank, giftId: gift.id });
      await audit(tx, {
        brandId: brand.id,
        actorUserId: null,
        action: 'gift.unlock',
        entity: 'member_gifts',
        entityId: gift.id,
        details: { memberId: game.member_id, kind: 'game', rewardId: reward.id, period, rank },
        at: now,
      });
      await enqueuePush(tx, {
        brandId: brand.id,
        memberId: game.member_id,
        kind: 'game_prize',
        ref: gift.id,
        payload: { giftId: gift.id, rank, period },
        now,
        sendAfter: now,
      });
    }
  }
  await tx`update public.game_leaderboards set prizes_given_at = ${now} where brand_id = ${brand.id} and period = ${period}`;
  return given;
}
