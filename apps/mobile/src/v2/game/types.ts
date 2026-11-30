/** Messages between the app and its copy of the brand's game (public-brands/<brand>/…/index.html, "app bridge"). */
export type GameMessage = { type: 'yiayia-game'; event: 'start' } | { type: 'yiayia-game'; event: 'over'; score: number };

export interface LeaderRow {
  name: string;
  score: number;
  me: boolean;
}

/** What the app tells the game: the leaderboard after a game (null: not saved), or that no more games are allowed today. */
export type AppMessage =
  | { result: { counted: boolean; rank: number | null; resetAt: string; name: string; top: LeaderRow[] | null } | null }
  | { blocked: string };

export interface GameFrameHandle {
  send(message: AppMessage): void;
}

export interface GameFrameProps {
  /** The game's address (web: on this site; native: on the club site), with `?app=1`. */
  url: string;
  title: string;
  onMessage(message: GameMessage): void;
}

export function isGameMessage(value: unknown): value is GameMessage {
  if (!value || typeof value !== 'object') return false;
  const m = value as Record<string, unknown>;
  if (m.type !== 'yiayia-game') return false;
  return m.event === 'start' || (m.event === 'over' && Number.isInteger(m.score) && (m.score as number) >= 0);
}
