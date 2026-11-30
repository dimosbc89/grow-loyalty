import { brand } from '../brand';

/**
 * Pictures of the v2 screens per brand. `require` of an image only works in the
 * app bundle, so they live here and not in the brand definitions (src/brand).
 * The Koala photo is the Figma placeholder (AI-generated, generic): replace it
 * with the client's own shot when it arrives. The Yiayia photo is cropped from the hero
 * shot on yiayiameatballs.gr (the client's own photography).
 */
const photos: Record<string, number> = {
  koala: require('../../brands/koala/welcome-photo.jpg'),
  yiayia: require('../../brands/yiayia/welcome-photo.jpg'),
};

export const welcomePhoto: number | undefined = photos[brand.slug];

/** Photo of each store by store code (brands/<brand>/stores/<code>.jpg), shown on top of its card. */
const storePhotos: Record<string, Record<string, number>> = {
  yiayia: { stadiou: require('../../brands/yiayia/stores/stadiou.jpg') },
};

export function storePhoto(code: string): number | undefined {
  return storePhotos[brand.slug]?.[code];
}

/** A picture placed in the 390 × 844 splash frame (frame units). */
export interface SplashPiece {
  source: number;
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Opening screen of a brand with its own look (BrandV2.look.splash): the badge (its
 * size and the height of its centre in the frame, where the logo mark lands), the lace
 * along the bottom and, flipped, along the top (width / height; drawn `patternScale` ×
 * the screen width), and the tagline as lettering pictures per language.
 */
export interface SplashArt {
  badge: number;
  badgeSize: number;
  badgeCentreY: number;
  pattern: number;
  patternAspect: number;
  patternScale: number;
  patternTop: boolean;
  lettering?: Record<'el' | 'en', SplashPiece[]>;
}

type Boxes = Record<'el' | 'en', { left: number; top: number; width: number; height: number }[]>;

/** Pictures and their boxes, in the order render.mjs writes them. */
function pieces(boxes: Boxes['el'], sources: number[]): SplashPiece[] {
  return boxes.map((b, i) => ({ ...b, source: sources[i]! }));
}

// Yiayia's lettering: brands/yiayia/splash (lettering.html, drawn by render.mjs in the
// style of the brand's Instagram posts; 1 Dec 2026).
const yiayiaBoxes = require('../../brands/yiayia/splash/lettering.json') as Boxes;

const splashArt: Record<string, SplashArt> = {
  yiayia: {
    badge: require('../../brands/yiayia/splash-badge.png'),
    badgeSize: 250,
    badgeCentreY: 150 + (250 * 786) / 780 / 2,
    pattern: require('../../brands/yiayia/splash-lace.png'),
    patternAspect: 1440 / 222,
    patternScale: 1.5,
    patternTop: true,
    lettering: {
      el: pieces(yiayiaBoxes.el, [
        require('../../brands/yiayia/splash/el-1.png'),
        require('../../brands/yiayia/splash/el-2.png'),
        require('../../brands/yiayia/splash/el-3.png'),
      ]),
      en: pieces(yiayiaBoxes.en, [
        require('../../brands/yiayia/splash/en-1.png'),
        require('../../brands/yiayia/splash/en-2.png'),
        require('../../brands/yiayia/splash/en-3.png'),
      ]),
    },
  },
};

export const splashPictures: SplashArt | undefined = splashArt[brand.slug];
