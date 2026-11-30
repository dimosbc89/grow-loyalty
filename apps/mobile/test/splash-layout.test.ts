import { describe, expect, it } from 'vitest';

import appConfig from '../app.config.ts?raw';
import { brands } from '../src/brand';
import { koalaArt } from '../src/brand/koalaArt';
import { yiayiaArt } from '../src/brand/yiayiaArt';
import { nativeSplashMarkWidth, splashDecos, splashFrame, splashLayout, splashMark } from '../src/v2/splashLayout';
import yiayiaLetteringHtml from '../brands/yiayia/splash/lettering.html?raw';
import yiayiaLettering from '../brands/yiayia/splash/lettering.json';
import yiayiaEl from '../src/brand/yiayia.el.json';
import yiayiaEn from '../src/brand/yiayia.en.json';

const native = import.meta.glob<{ iconBackground: string }>('../brands/*/native.json', { eager: true, import: 'default' });

describe('opening screen (Figma 01 Splash)', () => {
  it('starts from the native splash: same mark width and the same green', () => {
    expect(appConfig).toContain(`imageWidth: ${nativeSplashMarkWidth},`);
    for (const b of Object.values(brands)) {
      if (!b.v2) continue;
      expect(native[`../brands/${b.slug}/native.json`]!.iconBackground.toLowerCase(), b.slug).toBe(b.v2.colors.brand.toLowerCase());
    }
  });

  it('draws the Figma frame 1:1 on a 390 × 844 phone, the mark starting at the screen centre', () => {
    const aspect = 162.27 / 150;
    const l = splashLayout(390, 844, aspect);
    expect(l.scale).toBe(1);
    expect(l.left).toBe(0);
    expect(l.top).toBe(0);
    expect(l.markStart.translateY).toBeCloseTo(422 - (splashMark.top + 75), 5);
    expect(l.markStart.scale).toBeCloseTo(nativeSplashMarkWidth / 162.27, 3);
  });

  it('fits the whole frame on small and large screens (never crops)', () => {
    for (const [w, h] of [[375, 667], [430, 932], [360, 800], [820, 1180]] as const) {
      const l = splashLayout(w, h, 1.08);
      expect(splashFrame.width * l.scale).toBeLessThanOrEqual(w + 1e-9);
      expect(splashFrame.height * l.scale).toBeLessThanOrEqual(h + 1e-9);
      // Scaled about its centre, the frame's centre lands on the screen's centre.
      expect(l.left + splashFrame.width / 2).toBeCloseTo(w / 2, 9);
      expect(l.top + splashFrame.height / 2).toBeCloseTo(h / 2, 9);
      // The mark's first frame is as wide as on the native splash.
      expect(splashMark.height * 1.08 * l.scale * l.markStart.scale).toBeCloseTo(nativeSplashMarkWidth, 6);
    }
  });

  it('uses illustrations the brand has, inside the frame', () => {
    for (const d of splashDecos) {
      expect(koalaArt[d.name], d.name).toBeDefined();
      expect(d.left).toBeGreaterThanOrEqual(0);
      expect(d.top).toBeGreaterThanOrEqual(0);
      expect(d.left + d.size).toBeLessThanOrEqual(splashFrame.width);
      expect(d.top + d.size).toBeLessThanOrEqual(splashFrame.height);
    }
  });

  it("every decoration a brand names exists in its own illustration set", () => {
    const decor = brands.yiayia!.v2!.art.decor!;
    for (const [role, name] of Object.entries(decor)) {
      if (role === 'stores') continue;
      expect(yiayiaArt[name as string], `${role}: ${String(name)}`).toBeDefined();
    }
    for (const store of decor.stores ?? []) expect(yiayiaArt[store.art], store.art).toBeDefined();
    const v2 = brands.yiayia!.v2!;
    for (const name of [...Object.values(v2.art.byCategory), v2.art.fallback, v2.art.gift]) expect(yiayiaArt[name], name).toBeDefined();
  });

  it("lands the mark on a brand's badge when it has one", () => {
    const l = splashLayout(390, 844, 1, 276);
    expect(l.markStart.translateY).toBeCloseTo(422 - 276, 9);
  });

  it("draws Yiayia's tagline as lettering inside the frame, in both languages", () => {
    // Same words as v2.splash.tagline (accents and case aside), so the pictures never drift from the copy.
    const plain = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.,]/g, '').replace(/\s+/g, ' ').trim().toUpperCase();
    const tagline = { el: yiayiaEl['v2.splash.tagline'], en: yiayiaEn['v2.splash.tagline'] };
    for (const lang of ['el', 'en'] as const) {
      const words = new RegExp(`${lang}: \\[([^\\]]*)\\]`).exec(yiayiaLetteringHtml)![1]!.match(/'([^']*)'/g)!.map((w) => w.slice(1, -1));
      expect(plain(words.join(' ')), lang).toBe(plain(tagline[lang]));
      expect(yiayiaLettering[lang]).toHaveLength(3);
      for (const b of yiayiaLettering[lang]) {
        expect(b.left).toBeGreaterThanOrEqual(0);
        expect(b.left + b.width).toBeLessThanOrEqual(splashFrame.width);
        expect(b.top + b.height).toBeLessThanOrEqual(splashFrame.height);
      }
    }
  });
});
