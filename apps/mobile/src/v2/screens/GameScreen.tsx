import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { brand } from '../../brand';
import { useI18n } from '../../i18n/I18nProvider';
import type { ApiResult } from '../../lib/api';
import { clubUrlSetting } from '../../lib/env';
import { formatDayMonth, formatPoints } from '../../lib/format';
import { useSession } from '../../lib/session';
import { decorArt } from '../art';
import { AppScreen, TitleRow } from '../chrome';
import { GameFrame } from '../game/GameFrame';
import type { AppMessage, GameFrameHandle, GameMessage, LeaderRow } from '../game/types';
import { c, look, radius, raised, space, t } from '../theme';
import { Button, Icon, Illo, Sticker } from '../ui';

interface Prize {
  ranks: number;
  reward: { id: string; nameEl: string; nameEn: string } | null;
}

/** game/leaderboard (server packages/server/src/game.ts). */
interface Board {
  period: number;
  resetAt: string;
  top: LeaderRow[] | null;
  best: number | null;
  name: string;
  gamesLeftToday: number;
  prize: Prize;
}

/** game/finish. */
interface Finished {
  counted: boolean;
  refusal: string | null;
  score: number;
  best: number | null;
  name: string;
  rank: number | null;
  period: number;
  resetAt: string;
  top: LeaderRow[] | null;
  prize: Prize;
}

/** Where the app copy of the game is: on this site for the web app, on the club site in the native apps. */
function gameUrl(path: string): string | null {
  if (Platform.OS === 'web') return `${path}?app=1`;
  const club = clubUrlSetting();
  return club ? `${club.replace(/\/+$/, '')}${path}?app=1` : null;
}

/**
 * Παιχνίδι (30 Nov 2026): the brand site's game with the site's shared leaderboard. The
 * lobby shows the prize, the member's best this round and the leaderboard; «Παίξε» opens
 * the game full screen. The game's start and end go through the server (game/start,
 * game/finish), which times the game, checks the score and puts it on the leaderboard.
 */
export function GameScreen() {
  const { t: tr, locale } = useI18n();
  const { api, errorText } = useSession();
  const [board, setBoard] = useState<Board | 'loading' | 'error'>('loading');
  const [playing, setPlaying] = useState(false);
  const frame = useRef<GameFrameHandle>(null);
  const starting = useRef<Promise<ApiResult<{ sessionId: string }>> | null>(null);
  const url = brand.game ? gameUrl(brand.game.path) : null;

  const load = useCallback(async () => {
    if (!api) return;
    const result = await api.action<Board>('game/leaderboard', {}).send();
    setBoard(result.ok ? result.data : 'error');
  }, [api]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const reply = (message: AppMessage) => frame.current?.send(message);

  const onMessage = async (message: GameMessage) => {
    if (!api) return;
    if (message.event === 'start') {
      const start = api.action<{ sessionId: string }>('game/start', {}).send();
      starting.current = start;
      const result = await start;
      if (!result.ok && result.code === 'game_limit') reply({ blocked: errorText('game_limit') });
      return;
    }
    // A game ended: send its score with the game it belongs to.
    const start = starting.current;
    starting.current = null;
    const started = start ? await start : null;
    if (!started?.ok) {
      reply({ result: null });
      return;
    }
    const result = await api.action<Finished>('game/finish', { sessionId: started.data.sessionId, score: message.score }).send();
    if (!result.ok) {
      reply({ result: null });
      return;
    }
    const f = result.data;
    reply({ result: { counted: f.counted, rank: f.rank, resetAt: f.resetAt, name: f.name, top: f.top } });
    setBoard((prev) => (typeof prev === 'object' ? { ...prev, best: f.best, top: f.top ?? prev.top, resetAt: f.resetAt } : prev));
  };

  const close = () => {
    setPlaying(false);
    load();
  };

  const data = typeof board === 'object' ? board : null;
  const prize = data?.prize;
  const rewardName = prize?.reward ? (locale === 'el' ? prize.reward.nameEl : prize.reward.nameEn) : null;

  return (
    <AppScreen title={tr('v2.game.title')} onRefresh={load} gap={space[16]}>
      <TitleRow
        title={tr('v2.game.title')}
        sticker={data?.best != null ? <Sticker label={tr('v2.game.best', { score: formatPoints(data.best, locale) })} /> : undefined}
      />
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <Text style={[t.bodyM, styles.flex]}>{tr('v2.game.intro')}</Text>
          <Illo name={decorArt('hero')} size={84} />
        </View>
        {prize && rewardName && prize.ranks > 0 ? (
          <View style={styles.prize}>
            <Icon name="gift" size={20} color={c.brandText} />
            <Text style={[t.bodySStrong, styles.flex]}>{tr('v2.game.prize', { ranks: prize.ranks, reward: rewardName })}</Text>
          </View>
        ) : null}
        <Button label={tr('v2.game.play')} icon="game" onPress={() => setPlaying(true)} disabled={!url || data?.gamesLeftToday === 0} />
        {data ? <Text style={[t.bodyS, styles.center]}>{tr('v2.game.left', { count: data.gamesLeftToday })}</Text> : null}
      </View>

      <View style={styles.board} accessibilityRole="summary">
        <View style={styles.boardHead}>
          <Text accessibilityRole="header" style={t.displayS}>
            {tr('v2.game.leaderboard')}
          </Text>
          {data ? <Text style={t.bodyS}>{tr('v2.game.resetsOn', { date: formatDayMonth(data.resetAt, locale) })}</Text> : null}
        </View>
        {board === 'loading' ? <Text style={t.bodyS}>…</Text> : null}
        {board === 'error' || (data && data.top === null) ? <Text style={t.bodyS}>{tr('v2.game.offline')}</Text> : null}
        {data?.top && data.top.length === 0 ? <Text style={t.bodyS}>{tr('v2.game.empty')}</Text> : null}
        {data?.top?.slice(0, 10).map((row, i) => (
          <View
            key={`${i}-${row.name}-${row.score}`}
            accessible
            accessibilityLabel={`${i + 1}. ${row.name}${row.me ? ` (${tr('v2.game.you')})` : ''}, ${formatPoints(row.score, locale)}`}
            style={[styles.row, row.me && styles.rowMe, i > 0 && !row.me && styles.rowLine]}
          >
            <Text style={[t.title, styles.rank, i < (prize?.ranks ?? 0) && { color: c.brandText }]}>{i + 1}</Text>
            <Text numberOfLines={1} style={[row.me ? t.bodyMStrong : t.bodyM, styles.flex]}>
              {row.me ? `${row.name} (${tr('v2.game.you')})` : row.name}
            </Text>
            <Text style={t.title}>{formatPoints(row.score, locale)}</Text>
          </View>
        ))}
        {data && data.best === null ? <Text style={t.bodyS}>{tr('v2.game.noBest')}</Text> : null}
        <Text style={t.bodyS}>{tr('v2.game.shared')}</Text>
      </View>

      {url ? (
        <Modal visible={playing} animationType="slide" onRequestClose={close} presentationStyle="fullScreen" statusBarTranslucent>
          <View style={styles.modal}>
            <GameFrame ref={frame} url={url} title={tr('v2.game.title')} onMessage={onMessage} />
            <SafeAreaView edges={['top']} style={styles.closeBar} pointerEvents="box-none">
              <Pressable accessibilityRole="button" accessibilityLabel={tr('v2.game.close')} onPress={close} hitSlop={8} style={styles.close}>
                <Icon name="close" size={22} />
              </Pressable>
            </SafeAreaView>
          </View>
        </Modal>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center' },
  hero: { backgroundColor: c.surface, borderRadius: radius.lg, padding: space[16], gap: space[12], ...raised(4) },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  prize: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[8],
    padding: space[12],
    borderRadius: radius.md,
    backgroundColor: look ? c.sunSoft : c.coralSoft,
  },
  board: { backgroundColor: c.surface, borderRadius: radius.lg, paddingHorizontal: space[16], paddingVertical: space[12], gap: space[8], ...raised(4) },
  boardHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space[8], marginBottom: space[4] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[12], minHeight: 44, paddingHorizontal: space[8] },
  rowLine: { borderTopWidth: 1, borderTopColor: c.borderSubtle },
  rowMe: { backgroundColor: c.sunSoft, borderRadius: radius.sm },
  rank: { width: 24, textAlign: 'center' },
  modal: { flex: 1, backgroundColor: '#EC8B7F' },
  // Below the game's lives (top right).
  closeBar: { position: 'absolute', top: 56, right: 0 },
  close: {
    margin: space[12],
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
