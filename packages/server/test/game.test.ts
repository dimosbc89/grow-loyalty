import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type GameSite, type SiteBoard, createRedemption, deleteMember, finishGame, gameHistory, gameLeaderboard, gamePrizes, startGame } from '../src/index.js';
import { type TestDatabase, createTestDatabase } from './helpers/db.js';
import { type TestMember, at, ids, key, newMember, seedWorld, setBrandConfig } from './helpers/world.js';

/**
 * A stand-in for the brand site's leaderboard (/api/score, /api/leaderboard): keeps the
 * period's scores, highest first, like the site; `down` makes it unreachable.
 */
class FakeSite implements GameSite {
  rows: { name: string; score: number }[] = [];
  period = 1385;
  down = false;
  sent: { name: string; score: number }[] = [];
  private board(): SiteBoard {
    const top = [...this.rows].sort((a, b) => b.score - a.score).slice(0, 10);
    return { period: this.period, resetAt: (this.period + 1) * 15 * 86_400_000, top };
  }
  async submitScore(name: string, score: number) {
    if (this.down) return null;
    this.sent.push({ name, score });
    this.rows.push({ name, score });
    const sorted = [...this.rows].sort((a, b) => b.score - a.score);
    return { ...this.board(), rank: sorted.findIndex((r) => r.name === name && r.score === score) + 1 };
  }
  async leaderboard() {
    return this.down ? null : this.board();
  }
}

let db: TestDatabase;
const site = new FakeSite();
const siteFor = (url: string) => {
  expect(url).toBe('https://site.example');
  return site;
};
// Period 1385 runs 18 Nov – 3 Dec 2026 (00:00 UTC).
const t0 = '2026-11-30T10:00:00Z';

beforeAll(async () => {
  db = await createTestDatabase();
  await seedWorld(db.admin);
  await setBrandConfig(db.admin, ids.brand, { game: { siteUrl: 'https://site.example', prizeRewardId: ids.croissant } });
});
afterAll(async () => {
  await db?.drop();
});

async function play(member: TestMember, score: number, startIso: string, seconds: number) {
  const started = await startGame(db.server, { callerUserId: member.userId, now: at(startIso) });
  if (!started.ok) throw new Error(`start failed: ${started.code}`);
  return finishGame(db.server, { callerUserId: member.userId, sessionId: started.sessionId, score, now: at(startIso, seconds) }, siteFor);
}

describe('playing', () => {
  it('times the game on the server and sends a counted score to the site under the first name', async () => {
    const maria = await newMember(db.server, db.admin, { firstName: 'Μαρία' });
    const done = await play(maria, 420, t0, 90);
    expect(done.ok).toBe(true);
    if (!done.ok) return;
    expect(done).toMatchObject({ counted: true, refusal: null, score: 420, best: 420, name: 'Μαρία', rank: 1, period: 1385 });
    expect(done.resetAt).toBe('2026-12-03T00:00:00.000Z');
    expect(done.top?.[0]).toEqual({ name: 'Μαρία', score: 420, me: true });
    expect(done.prize.ranks).toBe(3);
    expect(done.prize.reward?.id).toBe(ids.croissant);
    expect(site.sent.at(-1)).toEqual({ name: 'Μαρία', score: 420 });
  });

  it('refuses a score the game cannot reach in the time played, and does not send it', async () => {
    const cheat = await newMember(db.server, db.admin, { firstName: 'Cheat' });
    const before = site.sent.length;
    const done = await play(cheat, 99_999, t0, 20);
    expect(done.ok && done.counted).toBe(false);
    expect(done.ok && done.refusal).toBe('too_high');
    expect(site.sent.length).toBe(before);
    const short = await play(cheat, 10, t0, 2);
    expect(short.ok && short.refusal).toBe('too_short');
  });

  it('finishes each game once, only by its own member', async () => {
    const a = await newMember(db.server, db.admin, { firstName: 'Άννα' });
    const b = await newMember(db.server, db.admin, { firstName: 'Βίκυ' });
    const started = await startGame(db.server, { callerUserId: a.userId, now: at(t0) });
    if (!started.ok) throw new Error('start');
    const finish = (userId: string) => finishGame(db.server, { callerUserId: userId, sessionId: started.sessionId, score: 50, now: at(t0, 60) }, siteFor);
    expect(await finish(b.userId)).toMatchObject({ ok: false, code: 'not_found' });
    expect((await finish(a.userId)).ok).toBe(true);
    expect(await finish(a.userId)).toMatchObject({ ok: false, code: 'already_used' });
  });

  it('allows a limited number of games a day', async () => {
    await setBrandConfig(db.admin, ids.brand, { game: { siteUrl: 'https://site.example', prizeRewardId: ids.croissant, maxGamesPerDay: 2 } });
    const m = await newMember(db.server, db.admin);
    expect((await startGame(db.server, { callerUserId: m.userId, now: at(t0) })).ok).toBe(true);
    expect((await startGame(db.server, { callerUserId: m.userId, now: at(t0, 60) })).ok).toBe(true);
    expect(await startGame(db.server, { callerUserId: m.userId, now: at(t0, 120) })).toMatchObject({ ok: false, code: 'game_limit' });
    expect((await startGame(db.server, { callerUserId: m.userId, now: at(t0, 86_401) })).ok).toBe(true);
    await setBrandConfig(db.admin, ids.brand, { game: { siteUrl: 'https://site.example', prizeRewardId: ids.croissant } });
  });

  it('keeps a counted game when the site cannot be reached', async () => {
    const m = await newMember(db.server, db.admin, { firstName: 'Offline' });
    site.down = true;
    const done = await play(m, 120, t0, 60);
    site.down = false;
    expect(done).toMatchObject({ ok: true, counted: true, rank: null, top: null, best: 120 });
  });

  it('has no game for a brand without one', async () => {
    const other = await newMember(db.server, db.admin, { brandSlug: 'other' });
    expect(await startGame(db.server, { callerUserId: other.userId, now: at(t0) })).toMatchObject({ ok: false, code: 'not_configured' });
  });

  it('shows the shared leaderboard with the member’s own rows marked', async () => {
    const nikos = await newMember(db.server, db.admin, { firstName: 'Νίκος' });
    site.rows.push({ name: 'Βασίλης', score: 880 });
    await play(nikos, 300, t0, 60);
    const board = await gameLeaderboard(db.server, { callerUserId: nikos.userId, now: at(t0, 120) }, siteFor);
    expect(board.ok).toBe(true);
    if (!board.ok) return;
    expect(board.top?.map((r) => [r.name, r.score, r.me])).toEqual([
      ['Βασίλης', 880, false],
      ['Μαρία', 420, false],
      ['Νίκος', 300, true],
      ['Offline', 120, false],
      ['Άννα', 50, false],
    ].filter(([n]) => n !== 'Offline'));
    expect(board.best).toBe(300);
    expect(board.gamesLeftToday).toBe(39);
  });
});

describe('prizes', () => {
  it('gives the members in the prize places a gift when the period ends, once', async () => {
    // Copy the running period's board, then run again after the reset.
    expect((await gamePrizes(db.server, { now: at('2026-12-02T23:55:00Z') }, siteFor)).copied).toBe(1);
    site.period = 1386;
    site.rows = [];
    const done = await gamePrizes(db.server, { now: at('2026-12-03T00:05:00Z') }, siteFor);
    expect(done.periodsClosed).toBe(1);
    // 1 Βασίλης (site player: no prize), 2 Μαρία, 3 Νίκος.
    expect(done.gifts.map((g) => g.rank)).toEqual([2, 3]);
    const gifts = await db.admin<{ kind: string; game_period: number; game_rank: number; status: string; expires_at: Date }[]>`
      select kind, game_period, game_rank, status, expires_at from public.member_gifts where kind = 'game' order by game_rank
    `;
    expect(gifts.map((g) => [g.game_period, g.game_rank, g.status])).toEqual([
      [1385, 2, 'available'],
      [1385, 3, 'available'],
    ]);
    expect(gifts[0]!.expires_at.toISOString()).toBe('2027-01-02T00:05:00.000Z');
    const again = await gamePrizes(db.server, { now: at('2026-12-03T00:10:00Z') }, siteFor);
    expect(again.periodsClosed).toBe(0);
    expect(again.gifts).toEqual([]);
  });

  it('a prize is redeemed like any gift', async () => {
    const [gift] = await db.admin<{ id: string; member_id: string; user_id: string }[]>`
      select g.id, g.member_id, m.user_id from public.member_gifts g join public.members m on m.id = g.member_id
      where g.kind = 'game' order by g.game_rank limit 1
    `;
    const code = await createRedemption(db.server, {
      callerUserId: gift!.user_id,
      memberId: gift!.member_id,
      giftId: gift!.id,
      idempotencyKey: key('prize'),
      now: at('2026-12-04T10:00:00Z'),
    });
    expect(code).toMatchObject({ ok: true, pointsSpent: 0, rewardId: ids.croissant });
  });

  it('forgets the leaderboard name when a member deletes their account', async () => {
    const gone = await newMember(db.server, db.admin, { firstName: 'Ελένη' });
    await play(gone, 90, '2026-12-04T10:00:00Z', 60);
    const deleted = await deleteMember(db.server, { callerUserId: gone.userId, confirm: true, idempotencyKey: key('delete'), now: at('2026-12-04T11:00:00Z') });
    expect(deleted.ok).toBe(true);
    const [row] = await db.admin<{ leaderboard_name: string | null }[]>`
      select leaderboard_name from public.game_sessions where member_id = ${gone.memberId}
    `;
    expect(row!.leaderboard_name).toBeNull();
  });

  it('gives the member a copy of their own games (download my data)', async () => {
    const nikos = await newMember(db.server, db.admin, { firstName: 'Νίκος' });
    await play(nikos, 300, '2026-12-20T10:00:00Z', 60);
    await play(nikos, 99_999, '2026-12-20T10:05:00Z', 20);
    const mine = await gameHistory(db.server, { callerUserId: nikos.userId });
    expect(mine.ok).toBe(true);
    if (!mine.ok) return;
    expect(mine.games.map((g) => [g.status, g.score, g.refusal, g.leaderboardName])).toEqual([
      ['counted', 300, null, 'Νίκος'],
      ['refused', 99_999, 'too_high', null],
    ]);
  });
});
