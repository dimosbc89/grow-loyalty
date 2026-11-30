# Yiayia: brand in the app

Studied on 30 Nov 2026 from yiayiameatballs.gr (site, `css/site.css`, `assets/svg`) and the Instagram feed @yiayiahomeofmeatballs. The app follows that brand, not Koala's look. Dimos asked for this the same day, after the first version reused Koala's design.

## What the brand looks like

| | Site and Instagram | In the app |
| --- | --- | --- |
| Colours | cream `#fff3ea`, coral `#f69893`, coral-dark `#e9827c`, salmon `#f9cec2`, card line `#fbebdc`, ink `#231f20`; no other colours | Same palette. Coral text on the page is `#b5433f`: the site's `#f69893` text is 2:1 and fails WCAG. Text on coral is ink (7.6:1), not white (2.1:1) |
| Headings | Asty CF Bold in coral (Greek); Cooper Nouveau script for English titles only (it has no Greek) | Commissioner Bold in `#b5433f` (free, has Greek, closest to Asty). No Cooper: the script lives in the wordmark |
| Labels, prices, buttons | DIN Alternate Bold, upper case | Roboto Condensed Bold (free, has Greek), upper case without tonos (`caps()` in `src/v2/theme.ts`) |
| Body | Asty CF Book | Commissioner Regular, ink |
| Buttons | pills: outlined in ink with ink caps (ORDER ONLINE, READ MORE), or coral filled (active tab) | Primary: coral pill, ink caps. Secondary: ink-outlined pill. Text links: underlined, sentence case |
| Cards | flat, rounded (radius 30–40), thin coral outline (the "12+ εκδοχές" boxes) | Flat, radius 24, 1.5 px coral outline, no shadow |
| Drawings | thin ink line, white fill, coral meatballs with ink curls and dashes (pan, bucket, plate, Yiayia on the phone, sprigs, icons) | The site's own drawings (`src/brand/yiayiaArt.ts`). Soda, dessert, fries, salad and pasta are ours, in the same style |
| Patterns | lace border in white on coral (footer), round badge, the cursive loops of the bowls | Opening screen: coral, the badge, lace along the top (upside down) and the bottom (`apps/mobile/brands/yiayia/splash-*.png`) |
| Lettering | Instagram posts (e.g. «Our heart belongs to keftedakia, but pasta»): solid condensed capitals, one big outlined word, a handwritten line in cream | Opening screen tagline: «ΜΙΚΡΕΣ ΜΠΟΥΚΙΕΣ, / ΜΕΓΑΛΑ (outlined) / ταξίδια.», pictures drawn from `apps/mobile/brands/yiayia/splash/lettering.html` by `render.mjs` (1 Dec 2026) |
| Photos | coral bowls, the store front with the neon sign, big rounded corners | Welcome photo from the site hero, with the wordmark in a notch of the corner (as on the site). Store card: the store-front photo |

Not used for Yiayia (Koala's look): 2 px ink outlines with a hard drop shadow, tilted stickers in a handwritten face, yellow and mint, sparkles, confetti, starbursts.

## How it is built

The shared v2 screens read `brand.v2.look` (`apps/mobile/src/brand/types.ts` `BrandLook`). Without it they keep Koala's look, so Koala is unchanged. Yiayia's values are in `apps/mobile/src/brand/yiayia.ts`.

Each build carries only its own brand's drawings (`src/v2/art.ts` picks the set from `EXPO_PUBLIC_BRAND` at build time).

## Fonts and licences

- Commissioner and Roboto Condensed: SIL Open Font License, subset to Latin + Greek (`apps/mobile/assets/fonts/*-OFL.txt`).
- Opening-screen lettering: Fira Sans Extra Condensed Bold and Mynerve, SIL Open Font License (`apps/mobile/brands/yiayia/splash/fonts/`). They are drawn into the pictures, not loaded by the app. A new tagline (`v2.splash.tagline`) needs the words in `lettering.html` and a new `render.mjs` run; a test checks they match.
- Yiayia's own faces (Asty CF, Cooper Nouveau, DIN Alternate) are licensed for their website. If Yiayia holds app licences, they can replace the free ones.
- The drawings, badge, lace, photos and logo belong to Yiayia; they come from the site GROW built for them.
