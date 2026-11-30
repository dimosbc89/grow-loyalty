import type { BrandDefinition } from './types';
import yiayiaEl from './yiayia.el.json';
import yiayiaEn from './yiayia.en.json';
import { mark, wordmark } from './yiayiaPaths';

/**
 * Υιάγια (Home of Meatballs, yiayiameatballs.gr): the site's palette (cream #fff3ea,
 * coral #f69893, coral-dark #e9827c, salmon #f9cec2, ink #231f20), the grandmother's
 * head as the mark and the «Υιάγια» wordmark (yiayiaPaths.ts). The coral is light, so
 * text on it is ink, and brand-coloured text uses a deeper rose (#a8323c, 6:1 on cream).
 * The site's fonts (Cooper Nouveau, Asty, DIN) are licensed: the app keeps the bundled
 * Manrope / M PLUS Rounded 1c / Playpen Sans.
 */
export const yiayia: BrandDefinition = {
  slug: 'yiayia',
  programName: 'Yiayia Meatballs',
  brandName: 'Yiayia',
  // GROW's support address until Yiayia gives its own.
  supportEmail: 'club-support@growagency.online',
  colors: {
    background: '#fff3ea',
    surface: '#ffffff',
    text: '#231f20',
    textMuted: '#6b5a57',
    line: '#f1dccf',
    scrim: 'rgba(35, 31, 32, 0.45)',
    header: '#f69893',
    onHeader: '#231f20',
    card: '#f69893',
    onCard: '#231f20',
    gift: '#f9cec2',
    onGift: '#231f20',
    primary: '#f69893',
    onPrimary: '#231f20',
    outline: '#231f20',
    accent: '#a8323c',
    pressed: '#e9827c',
    onPressed: '#231f20',
    logo: '#f69893',
    logoOnHeader: '#231f20',
    themeColor: '#f69893',
  },
  shape: { borderWidth: 2, borderColor: '#231f20', offsetShadow: true, outlineWidth: 2 },
  fonts: {
    body: { 500: 'Manrope_500Medium', 700: 'Manrope_700Bold', 800: 'Manrope_800ExtraBold' },
    display: { 500: 'MPLUSRounded1c_700Bold', 700: 'MPLUSRounded1c_700Bold', 800: 'MPLUSRounded1c_800ExtraBold' },
    webBodyStack: 'Manrope, system-ui, sans-serif',
    webDisplayStack: '"M PLUS Rounded 1c", system-ui, sans-serif',
  },
  logo: { mark, wordmark, wordmarkText: 'Υιάγια', widthScale: 1.6 },
  giftIcon: 'cup',
  // Legal entity: Yiayia's site gives the trade mark and address only; Dimos asks Yiayia (docs/yiayia/README.md).
  legal: { tradeName: 'Υιάγια — Home of Meatballs', company: null, address: null },
  v2: {
    colors: {
      app: '#fff3ea',
      surface: '#ffffff',
      sunken: '#fbebdc',
      ink: '#231f20',
      muted: '#6b5a57',
      brand: '#f69893',
      brandText: '#a8323c',
      brandPressed: '#e9827c',
      onBrand: '#231f20',
      onBrandSoft: '#231f20',
      border: '#8c7b78',
      borderSubtle: '#f1dccf',
      sun: '#f7d27a',
      sunSoft: '#fcebbe',
      coral: '#f69893',
      coralSoft: '#f9cec2',
      mint: '#a9d6b5',
      mintSoft: '#e1f1e5',
      berry: '#e9827c',
      error: '#b42318',
      disabled: '#ead9cf',
      onDisabled: '#6b5a57',
      wallet: '#111111',
      scrim: 'rgba(35, 31, 32, 0.45)',
    },
    fonts: {
      sticker: { 600: 'PlaypenSans_600SemiBold', 700: 'PlaypenSans_700Bold', 800: 'PlaypenSans_800ExtraBold' },
      webStickerStack: '"Playpen Sans", "Comic Sans MS", system-ui, sans-serif',
      displayBlack: 'MPLUSRounded1c_900Black',
    },
    tiers: {
      classic: { color: 'sun', icon: 'sparkle' },
      gold: { color: 'mint', icon: 'leaf' },
      club: { color: 'berry', icon: 'leaf' },
    },
    art: {
      byCategory: {
        'soft-drinks': 'soda',
        desserts: 'rice-pudding',
        sides: 'fries',
        salads: 'salad',
        kayianas: 'pan',
        keftedakia: 'meatballs',
        sandwiches: 'sandwich',
        pastas: 'pasta',
        specials: 'pita',
        kouvadakia: 'bucket',
      },
      fallback: 'meatballs',
      tile: {
        meatballs: 'sun',
        bucket: 'mint',
        sandwich: 'mint',
        pasta: 'mint',
        pita: 'coral',
        pan: 'sun',
        'rice-pudding': 'coral',
        soda: 'sun',
        fries: 'mint',
        salad: 'coral',
        heart: 'sun',
      },
      gift: 'rice-pudding',
      decor: {
        hero: 'meatballs',
        treat: 'rice-pudding',
        sprig: 'sprig',
        sprigOnBrand: 'sprig-light',
        steam: 'steam',
        stores: [
          { fill: 'sun', art: 'meatballs' },
          { fill: 'mint', art: 'bucket' },
        ],
      },
    },
    lockup: { mark: '#231f20', wordmark: '#f69893', markOnBrand: '#231f20', wordmarkOnBrand: '#fff3ea' },
  },
  copy: { el: yiayiaEl, en: yiayiaEn },
};
