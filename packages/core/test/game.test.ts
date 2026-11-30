import { describe, expect, it } from 'vitest';

import { defaultConfig, gamePeriodAt, gamePrizeExpiresAt, gameScoreProblem, leaderboardName, prizeRows, resolveConfig, validateConfig } from '../src/index.js';

const at = (iso: string) => new Date(iso);

describe('game periods', () => {
  it('numbers 15-day periods from 1970 like the brand site (period 1385 resets on 3 Dec 2026)', () => {
    const p = gamePeriodAt(at('2026-11-30T14:00:00Z'), defaultConfig);
    expect(p.period).toBe(1385);
    expect(p.resetAt.toISOString()).toBe('2026-12-03T00:00:00.000Z');
    expect(p.resetAt.getTime()).toBe(1796256000000); // the site's resetAt
    expect(p.startsAt.toISOString()).toBe('2026-11-18T00:00:00.000Z');
  });

  it('starts the next period exactly at the reset', () => {
    expect(gamePeriodAt(at('2026-12-02T23:59:59.999Z'), defaultConfig).period).toBe(1385);
    expect(gamePeriodAt(at('2026-12-03T00:00:00Z'), defaultConfig).period).toBe(1386);
  });
});

describe('which scores count', () => {
  const start = at('2026-11-30T10:00:00Z');
  const after = (s: number) => new Date(start.getTime() + s * 1000);

  it('counts a score the game can reach in the time played', () => {
    expect(gameScoreProblem(880, start, after(60), defaultConfig)).toBeNull();
    expect(gameScoreProblem(0, start, after(6), defaultConfig)).toBeNull();
  });

  it('refuses scores too high for the time, too short or too long games, and non-scores', () => {
    expect(gameScoreProblem(99_999, start, after(30), defaultConfig)).toBe('too_high');
    expect(gameScoreProblem(150 * 30 + 500, start, after(30), defaultConfig)).toBeNull();
    expect(gameScoreProblem(150 * 30 + 501, start, after(30), defaultConfig)).toBe('too_high');
    expect(gameScoreProblem(10, start, after(2), defaultConfig)).toBe('too_short');
    expect(gameScoreProblem(10, start, after(31 * 60), defaultConfig)).toBe('too_long');
    expect(gameScoreProblem(-5, start, after(60), defaultConfig)).toBe('not_a_score');
    expect(gameScoreProblem(10.5, start, after(60), defaultConfig)).toBe('not_a_score');
  });
});

describe('leaderboard names and prizes', () => {
  it('shows the first name as the site allows it', () => {
    expect(leaderboardName('  Μαρία  ')).toBe('Μαρία');
    expect(leaderboardName('<b>Νίκος</b>')).toBe('bΝίκος/b');
    expect(leaderboardName('Αλεξάνδρα-Μαρία Παπαδοπούλου')).toHaveLength(20);
    expect(leaderboardName('')).toBe('Μέλος');
  });

  it('gives the prize places of the final leaderboard', () => {
    const top = [
      { name: 'Βασίλης', score: 880 },
      { name: 'Σωσω', score: 70 },
      { name: 'Μαρία', score: 70 },
      { name: 'Νίκος', score: 40 },
    ];
    expect(prizeRows(top, defaultConfig).map((p) => [p.row.name, p.rank])).toEqual([
      ['Βασίλης', 1],
      ['Σωσω', 2],
      ['Μαρία', 3],
    ]);
    expect(prizeRows(top.slice(0, 1), defaultConfig)).toHaveLength(1);
    expect(gamePrizeExpiresAt(at('2026-12-03T00:05:00Z'), defaultConfig).toISOString()).toBe('2027-01-02T00:05:00.000Z');
  });
});

describe('game config', () => {
  it('validates a brand game config', () => {
    const ok = resolveConfig({ game: { siteUrl: 'https://yiayiameatballs.gr', prizeRewardId: '6f1c6f2e-31a1-4bb6-9f0e-6a0ef1f3c0a1' } });
    expect(ok.game.siteUrl).toBe('https://yiayiameatballs.gr');
    expect(ok.game.periodDays).toBe(15);
    expect(validateConfig({ ...defaultConfig, game: { ...defaultConfig.game, siteUrl: 'http://x.gr/path' } })).toContain(
      'game.siteUrl: must be an https origin like https://example.gr',
    );
  });
});
