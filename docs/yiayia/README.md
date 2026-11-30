# Yiayia Meatballs (Υιάγια Home of Meatballs)

Third brand on the platform. Dimos asked on 30 Nov 2026 for the same setup as Koala: web app, back office, iOS and Android from GROW's store accounts, Apple/Google Wallet, push, its own Supabase project. One store for now.

| What | Where |
| --- | --- |
| Brand slug | `yiayia` |
| Programme name | **Yiayia Meatballs** (Dimos, 30 Nov 2026) |
| Client | https://yiayiameatballs.gr · Instagram https://www.instagram.com/yiayiahomeofmeatballs/ |
| Supabase project | `gstvoomtfkofyrdmbbfo` (yiayia-meatballs, eu-central-1, GROW Agency org), settings in `supabase/projects/yiayia.json` |
| Data | `data/yiayia/` (brand, store, menu, rewards, wallet colours) → `supabase/seed/yiayia.sql`, applied by CI to the new project |
| Logo | the client's SVGs in `assets/brand/yiayia/` (grandmother's head = mark, «Υιάγια» = wordmark); shapes for the apps in `apps/mobile/src/brand/yiayiaPaths.ts` (test: `brand-paths.test.ts`) |
| Web app / back office (planned) | https://club.yiayiameatballs.gr / https://admin.yiayiameatballs.gr (DNS in GROW's Cloudflare); Pages projects `yiayia-club` / `yiayia-club-admin` (`yiayia-meatballs` is the client's own site, yiayiameatballs.gr) |
| Native identity | `online.growagency.yiayia`, scheme `yiayiameatballs://`, Expo slug `yiayia-meatballs` (`apps/mobile/brands/yiayia/native.json`), EAS profiles `yiayia` / `yiayia-preview` |

## Programme

Same rules as Overoll and Koala (`packages/core` defaults): 10 points per €1; tiers **Εγγόνι / Grandkid** (classic) 0 · **Αγαπημένο / Favourite** (gold) 1.500 · **Καμάρι / Pride & Joy** (club) 4.000 points in 12 months, ×1.00 / ×1.25 / ×1.50, rewards −0 / −20 / −30 %; codes valid 15 minutes; minimum age 15; points expire 12 months after the last purchase. Tier names chosen by Dimos on 30 Nov 2026.

Welcome gift: **Γλυκό της Υιάγια** (rice pudding, chocolate cream or strawberry jelly), once, after the first purchase.

Store: Υιάγια Σταδίου, Σταδίου 61, 104 31 Αθήνα, every day 12:00–24:00, 210 321 3491 (from the site, 30 Nov 2026).

### Reward catalog: proposal, waiting for Dimos and Yiayia

Built from the menu on the site (prices in `data/yiayia/menu.json`); points from the platform's rule (shelf price × 140, rounded to 50). No alcohol: the programme is open from age 15.

| Reward | Shelf price | Εγγόνι | Αγαπημένο | Καμάρι | Spend to earn it (Εγγόνι) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Αναψυκτικό ή χυμός | €1.80 | 250 | 200 | 180 | €25 |
| Γλυκό της Υιάγια (welcome gift) | €2.40 | 350 | 280 | 250 | €35 |
| Συνοδευτικό της επιλογής σου | €3.90 | 550 | 440 | 390 | €55 |
| Σαλάτα Υιάγια ή χόρτα εποχής | €4.90 | 700 | 560 | 490 | €70 |
| Καγιανάς | €5.50 | 750 | 600 | 530 | €75 |
| Μερίδα κεφτεδάκια | €8.20 | 1150 | 920 | 810 | €115 |
| Sandwich της επιλογής σου | €7.90 | 1100 | 880 | 770 | €110 |
| Υιάγια Pasta | €8.20 | 1150 | 920 | 810 | €115 |
| Old School ή Caesar Υιάγια | €8.90 | 1250 | 1000 | 880 | €125 |
| Κουβαδάκι κεφτεδάκια | €16.90 | 2350 | 1880 | 1650 | €235 |

Value back on spend: 7 % (Εγγόνι), 11 % (Αγαπημένο), 15 % (Καμάρι). Once live, changes go through the back office (Δώρα), as for Koala.

## Design

- Palette from the site: cream `#fff3ea`, coral `#f69893` (brand), coral-dark `#e9827c`, salmon `#f9cec2`, ink `#231f20`. Coral is light, so text on it is ink (7.6:1); brand-coloured text uses a deeper rose `#a8323c` (6:1 on cream, `v2.colors.brandText`). Contrast pairs are tested in `apps/mobile/test/brand.test.ts`.
- Fonts: the site's (Cooper Nouveau, Asty, DIN) are licensed, so the app keeps the bundled Manrope, M PLUS Rounded 1c and Playpen Sans; the wordmark carries the brand's own lettering (header lockup, splash).
- Illustrations: our own drawings in the menu's style (pink meatballs with ink speckles, ink outlines), `apps/mobile/src/brand/yiayiaArt.ts`, one per reward category plus the decorations (sprig with flowers, sparkle, confetti, steam).
- Welcome photo: cropped from the hero photo on yiayiameatballs.gr (`apps/mobile/brands/yiayia/welcome-photo.jpg`).
- Icon and splash: the head in ink on coral; Wallet pass coral with the cream wordmark, as on the bowls.
- Platform changes this brand needed (defaults keep Koala as it was): `brandText`, `lockup` (own wordmark shape), and `art.decor` (which drawings the splash, join and stores screens use).

## Status (30 Nov 2026)

- ☑ Brand data, seed, brand layer in the app and back office, icons, Wallet images, EAS profiles; all tests green.
- ☑ Supabase project created (same org as Overoll and Koala). CI applies the migrations, the function, the Auth settings and the seed on the next push to `main`, with `SUPABASE_ACCESS_TOKEN_YIAYIA` if set, otherwise `SUPABASE_ACCESS_TOKEN`.
- ☑ Cloudflare Pages `yiayia-club` (https://yiayia-club.pages.dev) and `yiayia-club-admin` (https://yiayia-club-admin.pages.dev), built from `main` (30 Nov); custom domains `club.` and `admin.yiayiameatballs.gr` added with their CNAMEs.
- ☐ Sign-in emails: Resend domain `yiayiameatballs.gr` and `RESEND_API_KEY_YIAYIA`; then `email.enabled: true` in `supabase/projects/yiayia.json`.
- ☐ Native: EAS project (`easProjectId` in `native.json`), App Store Connect and Play app records, Firebase app (`google-services.json`), review sign-in code `REVIEW_SIGN_IN_CODE_YIAYIA`.
- ☐ Wallet: Pass Type ID certificate (`APPLE_PASS_P12_YIAYIA`), Google Wallet class (issuer `3388000000023239253`).

## Questions for Yiayia (through Dimos)

1. Legal entity and registered address (terms and privacy show a draft notice until then).
2. Support email for members (the app uses club-support@growagency.online for now).
3. Approval of the reward catalog and the welcome gift above, and of the app texts (`apps/mobile/src/brand/yiayia.el.json` / `.en.json`).
4. OK to use the site's photography in the app; any better shots welcome.
5. Written authorization for GROW to publish the apps on their behalf (App Store guideline 4.2.6), as with Koala.
