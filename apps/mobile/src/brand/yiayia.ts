import type { BrandDefinition } from './types';
import yiayiaEl from './yiayia.el.json';
import yiayiaEn from './yiayia.en.json';
import { mark, wordmark } from './yiayiaPaths';

/**
 * Υιάγια (Home of Meatballs, yiayiameatballs.gr): the site's palette (cream #fff3ea,
 * coral #f69893, coral-dark #e9827c, salmon #f9cec2, ink #231f20), the grandmother's
 * head as the mark and the «Υιάγια» wordmark (yiayiaPaths.ts). The coral is light, so
 * text on it is ink, and coral text uses a deeper coral (#b5433f, 5:1 on cream).
 * Its own look (v2.look) follows the site and Instagram, not Koala's: see docs/yiayia/brand.md.
 */
export const yiayia: BrandDefinition = {
  slug: 'yiayia',
  programName: 'Yiayia Meatballs',
  brandName: 'Yiayia',
  // GROW's support address until Yiayia gives its own.
  supportEmail: 'club-support@growagency.online',
  // Apple Wallet: certificate "Yiayia Meatballs pass" in the function since 9 Dec 2026. Google Wallet: GROW's
  // issuer has publishing access (live for Koala since 4 Dec 2026); Yiayia's class is created by the first save.
  walletInApp: { apple: true, google: true },
  colors: {
    background: '#fff3ea',
    surface: '#ffffff',
    text: '#231f20',
    textMuted: '#6b5a57',
    line: '#f1dccf',
    scrim: 'rgba(35, 31, 32, 0.45)',
    header: '#f69893',
    onHeader: '#231f20',
    card: '#fbebdc',
    onCard: '#231f20',
    gift: '#f9cec2',
    onGift: '#231f20',
    primary: '#f69893',
    onPrimary: '#231f20',
    outline: '#231f20',
    accent: '#b5433f',
    pressed: '#e9827c',
    onPressed: '#231f20',
    logo: '#f69893',
    logoOnHeader: '#231f20',
    themeColor: '#f69893',
  },
  shape: { borderWidth: 1.5, borderColor: '#231f20', offsetShadow: false, outlineWidth: 1.5 },
  // The site's faces (Asty, Cooper Nouveau, DIN Alternate) are licensed for the web only; the app
  // uses the nearest free ones with Greek: Commissioner for Asty, Roboto Condensed for DIN.
  fonts: {
    body: { 500: 'Commissioner_400Regular', 700: 'Commissioner_700Bold', 800: 'Commissioner_800ExtraBold' },
    display: { 500: 'Commissioner_600SemiBold', 700: 'Commissioner_700Bold', 800: 'Commissioner_700Bold' },
    webBodyStack: 'Commissioner, "Helvetica Neue", Arial, sans-serif',
    webDisplayStack: 'Commissioner, "Helvetica Neue", Arial, sans-serif',
  },
  logo: { mark, wordmark, wordmarkText: 'Υιάγια', widthScale: 1.6 },
  giftIcon: 'cup',
  // Meatball Catcher, the site's game (yiayiameatballs.gr/game): app copy in public-brands/yiayia.
  game: { path: '/meatball-catcher/' },
  // Legal entity: Yiayia's site gives the trade mark and address only; Dimos asks Yiayia (docs/yiayia/README.md).
  legal: { tradeName: 'Υιάγια — Home of Meatballs', company: null, address: null },
  v2: {
    // The site's palette only: cream, coral, salmon, the card line and ink. Coral is light, so
    // text on it is ink; coral text on the page uses a deeper coral (5:1 on cream, 5.5:1 on white).
    // The accent roles of the shared screens (sun, coral, mint) map to the brand's pinks.
    colors: {
      app: '#fff3ea',
      surface: '#ffffff',
      sunken: '#fbebdc',
      ink: '#231f20',
      muted: '#6b5a57',
      brand: '#f69893',
      brandText: '#b5433f',
      brandPressed: '#e9827c',
      onBrand: '#231f20',
      onBrandSoft: '#231f20',
      border: '#8c7b78',
      borderSubtle: '#f6dfd2',
      sun: '#f69893',
      sunSoft: '#fde4dc',
      coral: '#f9cec2',
      coralSoft: '#fdeee8',
      mint: '#fbebdc',
      mintSoft: '#fff8f3',
      berry: '#e9827c',
      error: '#b42318',
      disabled: '#ead9cf',
      onDisabled: '#6b5a57',
      wallet: '#111111',
      scrim: 'rgba(35, 31, 32, 0.45)',
    },
    fonts: {
      // Labels, tags, buttons, prices and points: upper-case condensed, like the site's DIN.
      sticker: { 600: 'RobotoCondensed_700Bold', 700: 'RobotoCondensed_700Bold', 800: 'RobotoCondensed_700Bold' },
      webStickerStack: '"Roboto Condensed", "Arial Narrow", sans-serif',
      displayBlack: 'RobotoCondensed_700Bold',
    },
    tiers: {
      classic: { color: 'mint', icon: 'sparkle' },
      gold: { color: 'coral', icon: 'leaf' },
      club: { color: 'sun', icon: 'leaf' },
    },
    art: {
      byCategory: {
        'soft-drinks': 'soda',
        desserts: 'dessert',
        sides: 'fries',
        salads: 'salad',
        kayianas: 'pan',
        keftedakia: 'meatballs',
        sandwiches: 'sandwich',
        pastas: 'pasta',
        specials: 'plate',
        kouvadakia: 'bucket',
      },
      fallback: 'meatballs',
      // Every drawing sits on the same soft cream disc (the site's icons sit on the page).
      tile: Object.fromEntries(
        ['soda', 'dessert', 'fries', 'salad', 'pan', 'meatballs', 'sandwich', 'pasta', 'plate', 'bucket'].map((k) => [k, 'mint' as const]),
      ),
      gift: 'dessert',
      decor: {
        hero: 'meatballs',
        treat: 'plate',
        sprig: 'sprig',
        sprigOnBrand: 'sprig-card',
        steam: 'meatball',
        signIn: 'phone',
        step1: 'bag',
        step2: 'meatball-cluster',
        step3: 'chef-hat',
        stores: [{ fill: 'mint', art: 'meatballs' }],
      },
    },
    lockup: { mark: '#231f20', wordmark: '#f69893', markOnBrand: '#231f20', wordmarkOnBrand: '#fff3ea' },
    // yiayiameatballs.gr: flat cards with a thin coral line, ink-outlined pill buttons in upper
    // case, coral headings, no tilt and no sparkles; the badge and the lace on the opening screen.
    look: {
      surface: 'line',
      line: { width: 1.5, color: '#f69893' },
      control: { width: 1.5, color: '#231f20' },
      radius: 24,
      stickers: 'flat',
      buttonCase: 'upper',
      headings: 'brand',
      sparkles: false,
      splash: 'badge',
      photo: { radius: 32 },
    },
  },
  copy: { el: yiayiaEl, en: yiayiaEn },
};
