import type { Translate } from '../i18n/messages';
import type { GiftRow, RewardRow } from '../lib/data';
import { formatDayMonth } from '../lib/format';
import { giftArt, rewardArt } from './art';

export interface GiftLook {
  /** Illustration: the brand's welcome-gift drawing, or the prize reward's. */
  art: string;
  title: string;
  /** Short label (sticker, code screen). */
  badge: string;
  /** Second line: until when (and the place won, for a game prize). */
  line: string;
}

/** How a gift is shown: the welcome gift, or a game prize (kind 'game', 30 Nov 2026). */
export function giftLook(gift: GiftRow, rewards: readonly RewardRow[], tr: Translate, locale: 'el' | 'en'): GiftLook {
  const date = formatDayMonth(gift.expires_at, locale);
  if (gift.kind === 'game') {
    const reward = rewards.find((r) => r.id === gift.reward_id);
    return {
      art: rewardArt(reward ?? {}),
      title: reward ? (locale === 'el' ? reward.name_el : reward.name_en) : tr('v2.game.gift.title'),
      badge: tr('v2.game.gift.badge'),
      line: tr('v2.game.gift.body', { rank: gift.game_rank ?? 1, date }),
    };
  }
  return { art: giftArt(), title: tr('rewards.welcome.title'), badge: tr('rewards.welcome.badge'), line: tr('rewards.welcome.validUntil', { date }) };
}
