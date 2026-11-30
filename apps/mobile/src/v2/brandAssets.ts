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

/** Opening screen of a brand with its own look (BrandV2.look.splash): badge, and the pattern along the bottom (width / height). */
const splashArt: Record<string, { badge: number; pattern: number; patternAspect: number }> = {
  yiayia: {
    badge: require('../../brands/yiayia/splash-badge.png'),
    pattern: require('../../brands/yiayia/splash-lace.png'),
    patternAspect: 1440 / 222,
  },
};

export const splashPictures = splashArt[brand.slug];
