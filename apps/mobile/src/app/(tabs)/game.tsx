import { Redirect } from 'expo-router';

import { LoadError, Loading } from '../../components/RemoteContent';
import { brand } from '../../brand';
import { useI18n } from '../../i18n/I18nProvider';
import { useSession } from '../../lib/session';
import { AppScreen } from '../../v2/chrome';
import { GameScreen } from '../../v2/screens/GameScreen';
import { isV2 } from '../../v2/theme';

/** Παιχνίδι: only brands with a game (brand.game), signed-in members, v2 design. */
export default function GameTab() {
  const { auth, member, refresh } = useSession();
  const { t } = useI18n();
  if (!isV2 || !brand.game) return <Redirect href="/" />;
  if (member.status === 'ready') return <GameScreen />;
  if (auth.status === 'signed_out' || auth.status === 'not_configured') return <Redirect href="/" />;
  return <AppScreen title={t('v2.game.title')}>{member.status === 'error' ? <LoadError onRetry={refresh} /> : <Loading />}</AppScreen>;
}
