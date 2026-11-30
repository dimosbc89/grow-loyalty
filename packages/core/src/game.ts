/**
 * Mini game rules (ProgramConfig.game): leaderboard periods, which scores count, the
 * name members appear under and who wins a period. The game itself runs in the app;
 * scores are checked by the server and join the brand site's leaderboard.
 */
import type { ProgramConfig } from './config.js';

const DAY_MS = 86_400_000;

export interface GamePeriod {
  /** Period number: whole periods since 1970-01-01 UTC (the brand site's own numbering). */
  period: number;
  startsAt: Date;
  /** When the leaderboard resets (start of the next period). */
  resetAt: Date;
}

/** The leaderboard period `at` falls in. */
export function gamePeriodAt(at: Date, config: Pick<ProgramConfig, 'game'>): GamePeriod {
  const days = config.game.periodDays;
  const period = Math.floor(Math.floor(at.getTime() / DAY_MS) / days);
  return { period, startsAt: new Date(period * days * DAY_MS), resetAt: new Date((period + 1) * days * DAY_MS) };
}

export type GameScoreProblem = 'not_a_score' | 'too_short' | 'too_long' | 'too_high';

/**
 * Why a finished game does not count, or null when it does: the score must be a whole
 * number the game can reach in the time played (started → finished on the server's clock).
 */
export function gameScoreProblem(score: number, startedAt: Date, finishedAt: Date, config: Pick<ProgramConfig, 'game'>): GameScoreProblem | null {
  const g = config.game;
  if (!Number.isInteger(score) || score < 0) return 'not_a_score';
  const seconds = (finishedAt.getTime() - startedAt.getTime()) / 1000;
  if (seconds < g.minSeconds) return 'too_short';
  if (seconds > g.maxMinutes * 60) return 'too_long';
  if (score > g.maxPointsPerSecond * seconds + g.scoreAllowance) return 'too_high';
  return null;
}

/** The name a member appears under on the shared leaderboard: the first name, as the site allows it (≤ 20, no < >). */
export function leaderboardName(firstName: string | null | undefined): string {
  const clean = (firstName ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
  return [...clean].slice(0, 20).join('') || 'Μέλος';
}

export interface LeaderboardRow {
  name: string;
  score: number;
}

/**
 * The prize places of a period's final leaderboard: its first `prizeRanks` rows, as
 * the site ranks them (highest score first). Rows past a tie keep the site's order.
 */
export function prizeRows<T extends LeaderboardRow>(top: readonly T[], config: Pick<ProgramConfig, 'game'>): { row: T; rank: number }[] {
  return top.slice(0, config.game.prizeRanks).map((row, i) => ({ row, rank: i + 1 }));
}

/** When a prize gift given at `givenAt` expires. */
export function gamePrizeExpiresAt(givenAt: Date, config: Pick<ProgramConfig, 'game'>): Date {
  return new Date(givenAt.getTime() + config.game.prizeValidDays * DAY_MS);
}
