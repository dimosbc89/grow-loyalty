import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

import { brand } from '../brand';
import { useI18n } from '../i18n/I18nProvider';
import { useSession } from '../lib/session';
import { splashDecos, splashFrame, splashLayout, splashMark } from './splashLayout';
import { decorArt } from './art';
import { splashPictures } from './brandAssets';
import { c, caps, isV2, look, t } from './theme';
import { Illo, LogoMark, Sticker, Wordmark } from './ui';

/** On screen at least this long (the opening takes ~0.7 s), at most this long even if the card is still loading. */
const MIN_MS = 1600;
const MAX_MS = 3500;
const FADE_MS = 280;

/**
 * Opening screen of the v2 apps (Figma 01 Splash: brand green, the mark, «koala
 * coffee», the Club sticker, the illustrations and the tagline). The native splash
 * (expo-splash-screen) shows only the mark on the same green; this screen takes over
 * from it with the mark in the same place and size, moves it to its place in the
 * design while the rest appears, waits for the session, then fades out.
 * Native apps only: the web app opens straight onto its page.
 */
export function Splash() {
  if (Platform.OS === 'web' || !isV2) return null;
  return <SplashOverlay />;
}

function SplashOverlay() {
  const { t: tr, locale } = useI18n();
  const { auth, member } = useSession();
  // The window size draws the first frame; the overlay's own size (onLayout) then wins,
  // since it is the area actually covered (e.g. without Android's navigation bar).
  const win = useWindowDimensions();
  const [measured, setMeasured] = useState<{ width: number; height: number } | null>(null);
  const size = measured ?? win;
  // A brand's own look (Yiayia): its badge, lace top and bottom, the tagline as lettering.
  const art = look ? splashPictures : undefined;
  const letters = art?.lettering?.[locale];
  const lettered = Boolean(letters);
  const markCentre = art?.badgeCentreY ?? splashMark.top + splashMark.height / 2;
  const layout = splashLayout(size.width, size.height, brand.logo.mark.width / brand.logo.mark.height, markCentre);

  const intro = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const [minDone, setMinDone] = useState(false);
  const [maxDone, setMaxDone] = useState(false);
  const [gone, setGone] = useState(false);
  const loaded = auth.status !== 'loading' && member.status !== 'loading';
  const leave = minDone && (loaded || maxDone);

  useEffect(() => {
    let cancelled = false;
    const play = (reduceMotion: boolean) => {
      if (cancelled) return;
      if (reduceMotion) intro.setValue(1);
      // The lettering arrives line by line, so a brand with it gets a longer opening.
      else Animated.timing(intro, { toValue: 1, duration: lettered ? 1000 : 650, delay: 100, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    };
    AccessibilityInfo.isReduceMotionEnabled().then(play, () => play(true));
    const min = setTimeout(() => setMinDone(true), MIN_MS);
    const max = setTimeout(() => setMaxDone(true), MAX_MS);
    return () => {
      cancelled = true;
      clearTimeout(min);
      clearTimeout(max);
    };
  }, [intro, lettered]);

  useEffect(() => {
    if (!leave) return;
    Animated.timing(fade, { toValue: 0, duration: FADE_MS, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => setGone(true));
  }, [leave, fade]);

  if (gone) return null;

  const markTranslateY = intro.interpolate({ inputRange: [0, 1], outputRange: [layout.markStart.translateY, 0] });
  const markScale = intro.interpolate({ inputRange: [0, 1], outputRange: [layout.markStart.scale, 1] });
  // Everything else appears in the second half of the move, with a small pop.
  const appear = intro.interpolate({ inputRange: [0, 0.45, 1], outputRange: [0, 0, 1] });
  const pop = intro.interpolate({ inputRange: [0, 0.45, 1], outputRange: [0.6, 0.6, 1] });
  const markFade = intro.interpolate({ inputRange: [0, 0.5, 0.8], outputRange: [1, 1, 0] });
  // The lace comes in from the edges; each line of lettering rises in after the one before.
  const laceIn = intro.interpolate({ inputRange: [0, 0.6], outputRange: [1, 0], extrapolate: 'clamp' });
  const lineIn = (i: number) => intro.interpolate({ inputRange: [0.45 + i * 0.13, 0.75 + i * 0.1], outputRange: [0, 1], extrapolate: 'clamp' });
  const laceWidth = art ? size.width * art.patternScale : 0;
  const laceHeight = art ? laceWidth / art.patternAspect : 0;

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.root, { opacity: fade }]}
      pointerEvents={leave ? 'none' : 'auto'}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        if (width > 0 && height > 0 && (width !== measured?.width || height !== measured?.height)) setMeasured({ width, height });
      }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={letters ? `${brand.programName}. ${tr('v2.splash.tagline')}` : brand.programName}
    >
      <StatusBar style={isDark(c.onBrandSoft) ? 'dark' : 'light'} />
      {size.width > 0 && size.height > 0 ? (
        <View
          style={[styles.frame, { left: layout.left, top: layout.top, transform: [{ scale: layout.scale }] }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {art ? (
            // A brand's own look: its badge where the mark lands, the mark fading into it.
            <Animated.View
              style={[
                styles.badge,
                { left: (splashFrame.width - art.badgeSize) / 2, top: art.badgeCentreY - art.badgeSize / 2, opacity: appear, transform: [{ scale: pop }] },
              ]}
            >
              <Image source={art.badge} style={{ width: art.badgeSize, height: art.badgeSize }} contentFit="contain" accessible={false} />
            </Animated.View>
          ) : null}
          {(look ? [] : splashDecos).map((d) => (
            <Animated.View
              key={d.name}
              style={{ position: 'absolute', left: d.left, top: d.top, opacity: appear, transform: [{ rotate: `${d.rotate}deg` }, { scale: pop }] }}
            >
              <Illo name={'role' in d ? decorArt(d.role) : d.name} size={d.size} />
            </Animated.View>
          ))}
          <View style={[styles.brand, { top: markCentre - splashMark.height / 2 }]}>
            <Animated.View style={{ transform: [{ translateY: markTranslateY }, { scale: markScale }], opacity: look ? markFade : 1 }}>
              <LogoMark height={splashMark.height} color={brand.v2?.lockup?.markOnBrand ?? c.onBrandSoft} />
            </Animated.View>
            {look ? null : brand.v2?.lockup && brand.logo.wordmark ? (
              <Animated.View style={[styles.wordmarkShape, { opacity: appear }]}>
                <Wordmark height={48} onDark />
              </Animated.View>
            ) : (
              <Animated.Text style={[t.displayL, styles.wordmark, { opacity: appear }]}>{brand.logo.wordmarkText}</Animated.Text>
            )}
            {/* Figma: 20 below the wordmark to the sticker instance, whose own padding is 8 (ours is 6). */}
            {look ? null : (
              <Animated.View style={{ marginTop: 22, opacity: appear, transform: [{ scale: pop }] }}>
                <Sticker label={tr('v2.splash.sticker')} color="sun" rotate={6} style={styles.sticker} />
              </Animated.View>
            )}
          </View>
          {letters ? (
            letters.map((p, i) => {
              const shown = lineIn(i);
              const rise = shown.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });
              return (
                <Animated.View key={i} style={{ position: 'absolute', left: p.left, top: p.top, opacity: shown, transform: [{ translateY: rise }] }}>
                  <Image source={p.source} style={{ width: p.width, height: p.height }} contentFit="contain" accessible={false} />
                </Animated.View>
              );
            })
          ) : (
            <Animated.Text style={[look ? [t.sticker, styles.taglineLabel] : t.hand, styles.tagline, { opacity: appear }]}>
              {look ? caps(tr('v2.splash.tagline')) : tr('v2.splash.tagline')}
            </Animated.Text>
          )}
        </View>
      ) : null}
      {art && size.width > 0 ? (
        // The brand's lace (its site footer) along the bottom and, upside down, along the top,
        // edge to edge on any screen, sliding in from the edges.
        <>
          <Animated.View
            style={[styles.pattern, { bottom: 0, left: (size.width - laceWidth) / 2, opacity: appear, transform: [{ translateY: Animated.multiply(laceIn, laceHeight) }] }]}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Image source={art.pattern} style={{ width: laceWidth, height: laceHeight }} contentFit="fill" accessible={false} />
          </Animated.View>
          {art.patternTop ? (
            <Animated.View
              style={[styles.pattern, { top: 0, left: (size.width - laceWidth) / 2, opacity: appear, transform: [{ translateY: Animated.multiply(laceIn, -laceHeight) }] }]}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <Image source={art.pattern} style={{ width: laceWidth, height: laceHeight, transform: [{ scaleY: -1 }] }} contentFit="fill" accessible={false} />
            </Animated.View>
          ) : null}
        </>
      ) : null}
    </Animated.View>
  );
}

/** Dark text on the brand colour (Yiayia's pink) wants dark status-bar icons. */
function isDark(hex: string): boolean {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r! + 0.587 * g! + 0.114 * b! < 128;
}

const styles = StyleSheet.create({
  root: { backgroundColor: c.brand, zIndex: 100, elevation: 100 },
  frame: { position: 'absolute', width: splashFrame.width, height: splashFrame.height },
  brand: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  wordmark: { marginTop: 10, color: c.onBrandSoft },
  wordmarkShape: { marginTop: 12 },
  sticker: { alignSelf: 'center' },
  tagline: { position: 'absolute', left: 16, right: 16, top: 766, textAlign: 'center', color: c.onBrandSoft },
  taglineLabel: { top: 640, fontSize: 18, lineHeight: 22, letterSpacing: 1.6 },
  badge: { position: 'absolute' },
  pattern: { position: 'absolute' },
});
