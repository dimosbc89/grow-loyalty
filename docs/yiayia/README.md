# Yiayia Meatballs (Υιάγια Home of Meatballs)

Third brand on the platform. Dimos asked on 30 Nov 2026 for the same setup as Koala: web app, back office, iOS and Android from GROW's store accounts, Apple/Google Wallet, push, its own Supabase project. One store for now.

| What | Where |
| --- | --- |
| Brand slug | `yiayia` |
| Programme name | **Yiayia Meatballs** (Dimos, 30 Nov 2026) |
| Client | https://yiayiameatballs.gr · Instagram https://www.instagram.com/yiayiahomeofmeatballs/ |
| Supabase project | `gstvoomtfkofyrdmbbfo` (yiayia-meatballs, eu-central-1, GROW Agency org), settings in `supabase/projects/yiayia.json` |
| Data | `data/yiayia/` (brand, store, menu, rewards, wallet colours) → `supabase/seed/yiayia.sql`, applied by CI to the new project |
| Logo and drawings | the client's SVGs in `assets/brand/yiayia/` (grandmother's head = mark, «Υιάγια» = wordmark; shapes in `apps/mobile/src/brand/yiayiaPaths.ts`), the site's drawings in `apps/mobile/src/brand/yiayiaArt.ts` |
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

## Store listings

Texts and images for App Store Connect and Google Play: [store-listing.md](store-listing.md).

### Store declarations (filled 9 Dec 2026)

What the app collects is Koala's list plus the game: email, first name, member ID, purchase history (points ledger), the push token if the member allows notifications, and game results (score, time played) when the member plays. The first name and counted scores go to the site's public leaderboard (`yiayiameatballs.gr/api/score`): that is the game the member chose to play, not a transfer to a third party, so neither store's form marks it as "shared". **The privacy policy (`apps/mobile/src/legal/privacy.ts`) does not mention the game or the leaderboard yet**: add it (with Dimos's OK on the wording) before review.

- **App Store, App Privacy** (published 9 Dec): Name, Email Address, User ID, Purchase History, Gameplay Content, all linked to the user, none for tracking. Privacy policy https://club.yiayiameatballs.gr/privacy.
- **App Store, age rating 16+** (terms set a minimum age of 15; Apple has no 15+), contests "infrequent" (the game's prize), user-generated content no. Age suitability URL https://club.yiayiameatballs.gr/terms. Content rights: third-party content (Yiayia's brand, menu, photos) with the rights, resting on Yiayia's authorization letter (still to come).
- **App Store, version 1.0.0** (not submitted): Greek and English (U.K.) texts and 1206×2622 screenshots, build 1.0.0 (3), automatic release after approval, Greece only, free. App Review information: sign-in user `appreview@growagency.online`, contact Dimos (hello@growagency.online, as for Koala), notes on sign-in, the game and its prize, Wallet, account deletion, and GROW publishing on Yiayia's behalf. **The password field is empty: Dimos types the code from `REVIEW_SIGN_IN_CODE_YIAYIA`.** "Add for Review" not pressed.
- **Play, store listing** (saved, not sent for review): Greek default with en-GB and en-US translations, 512 icon, Greek and English feature graphics, five phone screenshots per language, assets declared as not AI-made. Store settings: App, Food & Drink, contact club-support@growagency.online, website https://yiayiameatballs.gr.
- **Play, App content** (all 10 complete): privacy policy; ads no; advertising ID no; government no; **financial features: "Rewards, points … and other incentives"** (Koala answered "none"; no documents asked); health none; target audience 16–17 and 18+; content rating (IARC, "All other app types", contact club-support@growagency.online): online content yes, everything else no (the game's dessert is not "cash or items of significant value") → PEGI 3 / ESRB Everyone / USK 0 / Classind L; Data safety: collected, not shared, encrypted in transit, not ephemeral: Name, Email, User IDs (required; app functionality, account management, plus advertising or marketing for email), Purchase history (required; app functionality, analytics, fraud prevention), App activity → Other actions (optional; app functionality: the game), Device or other IDs (optional; app functionality, advertising or marketing: push); account creation "username and other authentication"; delete-account URL https://club.yiayiameatballs.gr/privacy. Sign-in details: "App review account", `appreview@growagency.online`, instructions; **password empty, for Dimos to type** (the code from `REVIEW_SIGN_IN_CODE_YIAYIA`).

## Design

Yiayia's own look, from its site and Instagram: [brand.md](brand.md). Cream and coral, Commissioner and Roboto Condensed (free stand-ins for Asty and DIN), flat cards with a thin coral line, ink-outlined pills, the site's own drawings, and on the opening screen the badge with the lace. The first version (30 Nov) reused Koala's look; Dimos asked for the brand's own the same day.

## Mini game: Meatball Catcher (30 Nov 2026, to approve)

The site's game (https://yiayiameatballs.gr/meatball-catcher/) as a fifth tab, «Παιχνίδι», with the site's own leaderboard:

- The app shows a copy of the site's game (`apps/mobile/public-brands/yiayia/meatball-catcher/`, without the site's analytics) with a small bridge, active only with `?app=1`. The web app opens it in a frame, the native apps in a web view (`react-native-webview`, so the native apps need new builds).
- Every game goes through the server: `game/start` notes the time, `game/finish` checks the score against the time played (`gameScoreProblem` in `packages/core`) and sends counted scores to the site's `/api/score` under the member's first name. Members see the same leaderboard as the site, with their own rows marked.
- Prize: when the leaderboard resets (every 15 days, as on the site), members in the first 3 places get «Γλυκό της Υιάγια» as a gift for 30 days (`data/yiayia/game.json`, `game.*` in the brand config). A job every 5 minutes copies the leaderboard and gives the prizes, with a push. Site players can take places, not prizes.
- If the site changes its game, the copy needs a refresh (the bridge hooks into the game's `reset` and `endGame`).
- Cheating: the server refuses impossible scores, but a skilled cheater can still post a plausible top score. The prize is small and once per period. The back office cannot withdraw a gift yet (it adjusts points only).

## Status (30 Nov 2026)

- ☑ Brand data, seed, brand layer in the app and back office, icons, Wallet images, EAS profiles; all tests green.
- ☑ Supabase project created (same org as Overoll and Koala). CI applies the migrations, the function, the Auth settings and the seed on every push to `main`, with `SUPABASE_ACCESS_TOKEN_YIAYIA` if set, otherwise `SUPABASE_ACCESS_TOKEN`. Until 9 Dec 2026 the deploy failed with HTTP 403: Supabase tokens are now scoped, and the shared token only reaches Overoll and Koala. Dimos added `SUPABASE_ACCESS_TOKEN_YIAYIA` on 9 Dec 2026 (Supabase token "CI deploy yiayia": project yiayia-meatballs only, Full access, no expiry).
- ☑ Cloudflare Pages `yiayia-club` (https://yiayia-club.pages.dev) and `yiayia-club-admin` (https://yiayia-club-admin.pages.dev), built from `main` (30 Nov); custom domains `club.` and `admin.yiayiameatballs.gr` added with their CNAMEs.
- ☑ Sign-in emails: sent from app@yiayiameatballs.gr through Resend SMTP since 9 Dec 2026 (domain verified in Resend, key `yiayia-club` in the GitHub secret `RESEND_API_KEY_YIAYIA`, `email.enabled: true` in `supabase/projects/yiayia.json`).
- ☑ Native: EAS project `yiayia-meatballs` on GROW's Expo account (grow-agency-lp), ID `3a4baade-4240-468d-ae22-543ea02a7adc` in `native.json` (1 Dec 2026); first builds started the same day from the "Native builds" workflow: Android store build 1.0.0 (3) (EAS `becec5ee`) and test APK (EAS `fbe820a8`), Android keystore made by EAS (the first parallel store job failed on the race and was restarted on `eas/yiayia/android/store`). iOS not built yet: EAS needs Apple credentials for `online.growagency.yiayia` once (the GitHub secrets have no App Store Connect API key), either the `EXPO_ASC_*` secrets, one interactive `eas build -p ios --profile yiayia` by the Apple account holder, or the App ID and an App Store profile made in the Apple Developer portal and uploaded to the project's credentials on expo.dev.
- ☑ iOS (9 Dec 2026): App ID `online.growagency.yiayia` (Push Notifications) and the App Store profile "Yiayia Meatballs App Store" (UUID 677b9dda…, expires 8 Nov 2027 with the distribution certificate) registered in GROW's Apple Developer account; on expo.dev the bundle uses the shared distribution certificate (serial 7717908E…), the team push key `YMKGLPS3M8` and the saved ASC API key `55RLXDXDN3` for submissions. First store build 1.0.0 (2) (EAS `9c17c9c6`) sent to App Store Connect (EAS submission `d79a61dd`) and in TestFlight's internal group "Team (Expo)".
- ☑ App Store Connect app "Yiayia Meatballs", Apple ID `6844921331`, SKU `yiayia-meatballs`, primary language Greek (`eas.json` `submit.yiayia.ios`).
- ☑ Google Play app "Yiayia Meatballs" (`online.growagency.yiayia`, default language Greek, free) in GROW's Play account, app ID 4975118009814476474 (9 Dec 2026); internal testers: email list "Yiayia Meatballs" (dimos@growagency.online).
- ☑ Firebase project `yiayia-meatballs` (GROW's organisation growagency.online, no Analytics, no Gemini), Android app `online.growagency.yiayia`; its `google-services.json` in `apps/mobile/brands/yiayia/`. Android store build with Firebase: EAS `fa4a40fa` (9 Dec 2026).
- ☑ FCM V1 service account key on expo.dev (Credentials → Android → FCM V1), generated in Firebase → Service accounts and uploaded by Dimos on 9 Dec 2026 (private key ID 604b17f9…, firebase-adminsdk-fbsvc@yiayia-meatballs); never in the repo.
- ☑ Play internal testing: release 4 (1.0.0) (EAS `fa4a40fa`, with Firebase push) available to the list "Yiayia Meatballs" since 9 Dec 2026 12:05; testers join at https://play.google.com/apps/internaltest/4699527605714610889. Play App Signing on (Google-managed key).
- ☐ Wallet in the apps: `walletInApp: { apple: true, google: true }` in `apps/mobile/src/brand/yiayia.ts` since 9 Dec 2026 (the store builds show a Wallet button only when this is set: store review refuses buttons that do not work). New builds from that commit; check Add to Apple Wallet in TestFlight and Add to Google Wallet in Play internal testing before any review.
- ☑ Store listings and declarations in App Store Connect and Play Console (9 Dec 2026; see Store declarations above). Saved, nothing sent for review.
- ☐ Review sign-in code `REVIEW_SIGN_IN_CODE_YIAYIA` (GitHub secret, then typed by Dimos in App Store Connect → App Review information and Play → Sign in details); Android 1.0.0 (5) (EAS `07a02a7d`, with the Wallet button) uploaded to Play internal testing; privacy policy to mention the game; then App Review and Play review, only with Dimos's OK and after Yiayia approves the catalog, the dessert and the game.
- ☑ Apple Wallet (9 Dec 2026): Pass Type ID `pass.online.growagency.yiayia` ("Yiayia Meatballs loyalty card") and its certificate "Yiayia Meatballs pass" (expires 8 Jan 2028: renew before then, or passes stop updating). CSR from Dimos's Mac (login keychain), .p12 exported there and put in the GitHub secrets `APPLE_PASS_P12_YIAYIA` (base64) and `APPLE_PASS_P12_PASSWORD_YIAYIA`; CI hands it to the Edge Function.
- ☐ Google Wallet: nothing to register. GROW's issuer `3388000000023239253` already has publishing access (Koala), CI gives Yiayia's function the shared `GOOGLE_WALLET_SERVICE_ACCOUNT`, and the class `3388000000023239253.yiayia-club` is created by the first save (`reviewStatus: UNDER_REVIEW`, approved automatically). To check with a real member from the web app.

## Questions for Yiayia (through Dimos)

1. Legal entity and registered address (terms and privacy show a draft notice until then).
2. Support email for members (the app uses club-support@growagency.online for now).
3. Approval of the reward catalog and the welcome gift above, and of the app texts (`apps/mobile/src/brand/yiayia.el.json` / `.en.json`).
4. OK to use the site's photography in the app; any better shots welcome.
5. Written authorization for GROW to publish the apps on their behalf (App Store guideline 4.2.6), as with Koala.
6. Mini game: OK to bring the site's game into the app with the shared leaderboard; the prize (proposed: «Γλυκό της Υιάγια» for the first 3 places, every 15 days).
