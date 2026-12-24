# Hue Tubes: colour-sort puzzle for Android and the web

[![tests and android build](https://github.com/Ashhar-Hussain/hue-tubes/actions/workflows/android.yml/badge.svg)](https://github.com/Ashhar-Hussain/hue-tubes/actions/workflows/android.yml)
[![Play in the browser](https://img.shields.io/badge/play-hue--tubes.netlify.app-7cf0d0)](https://hue-tubes.netlify.app)

A calm colour-sorting puzzle: pour the marbles between tubes until every tube holds one colour. The same game runs in the browser as an installable offline web app and on Android as a native app built with Capacitor, with AdMob ads and Google's consent form. Every build makes a debug APK to install on a phone and an app bundle ready for Google Play.

<p>
<img src="store/gameplay.gif" width="30%" alt="Level 11 solved at par, move by move">
<img src="store/screen-1.png" width="30%" alt="Level 4 with five tubes">
<img src="store/screen-2.png" width="30%" alt="Level 16 with a tube lifted">
</p>

## What it does

- **Endless levels that can all be solved.** Each level is dealt from a seed, and a solver checks it before it is shown and sets the par. Puzzles grow from 3 to 12 colours.
- **Hints that lead somewhere.** A hint is the next move of one full solution. Solving again from scratch after each move can suggest undoing the last move, so a player could go round in circles; the hint planner keeps its solution and only plans again when the player leaves it.
- **Undo, Restart, one extra tube per level, stars for par**, sound and haptics, a shapes-on-marbles mode for colour-blind players, keyboard and reduced-motion support.
- **A daily puzzle** (the calendar button): one board a day, the same for everyone, numbered from 1 December 2026 in the player's own time zone. The first finish counts, a streak grows on consecutive days, and Share copies a short result (stars, moves and par) to post anywhere. It shares the current level's hint allowance and never triggers a full-screen ad. The tests solve two years of daily boards.
- **18 languages** ([www/i18n.js](www/i18n.js)): English, Spanish, Portuguese, French, German, Italian, Russian, Polish, Turkish, Arabic, Urdu, Hindi, Indonesian, Vietnamese, Chinese (Simplified and Traditional), Japanese and Korean. The language follows the browser or phone setting (`?lang=ur` forces one), Arabic and Urdu are laid out right to left, and the texts avoid plural forms so one template fits every number.
- **Android app with ads that respect players** ([www/ads.js](www/ads.js)):
  - Google's consent form (UMP) runs before any ad request where the law requires it, and an "Ad choices" link lets players change their mind later.
  - A banner at the bottom; the game moves its buttons up so nothing is covered.
  - One free hint per level, then an optional rewarded video for each extra hint. If no video can be shown, the hint is free instead of blocked.
  - A full-screen ad between levels at most every 3 levels, never before level 8 and never within 150 seconds of another full-screen ad. All of these numbers are in [www/ads-config.js](www/ads-config.js).
  - If consent is refused or the ad SDK fails, ads stay off and every hint is free. The web version never shows ads.

## Web game portals (CrazyGames and itch.io)

`python3 tools/build_portals.py` builds two uploads from the same game:

- `dist/hue-tubes-crazygames.zip` uses the CrazyGames HTML5 SDK v3 through [www/portal-ads.js](www/portal-ads.js), with the same player-friendly rules as the Android app: the first hint on each level is free, a rewarded video only when the player asks for another (free if no video can be shown), a midgame ad at most every 3 levels from level 8 and never within 150 seconds of another, sound muted and input paused while an ad plays, and the gameplay events CrazyGames asks for (`gameplayStart`, `gameplayStop`, `happytime`).
- `dist/hue-tubes-itch.zip` has no ads.

Both leave out the service worker and the manifest, since the portal hosts the files. `npm test` checks the CrazyGames ad logic with a fake SDK, and `npm run test:portals` plays both builds in headless Chromium. Covers, the two preview videos (`node tools/record_preview.mjs` films a real solve through Chrome's screencast) and the upload steps are in [store/portals](store/portals/listing.md).

## Tests

| Command | What it checks | Result |
| --- | --- | --- |
| `npm test` | Rules, 60 dealt levels replayed move by move, following hints to the end on 40 levels; then the ad logic with a fake AdMob plugin (consent, banner, free and rewarded hints, cancelled or failed videos, pacing of full-screen ads, privacy options); then the translation tables (every key and placeholder in every language, label lengths, language choice); then the daily puzzle (same board each day, different days differ, 730 days solved and replayed) | 287 + 30 passed |
| `npm run test:ui` | Plays real levels in headless Chromium with the hint button: once as the web game, three times as the Android app with a fake plugin (banner space, badge, videos, full-screen ad between levels, ad choices, cancelled video, no consent); then opens the game in all 18 languages on a 360-pixel-wide phone screen and checks, with the normal font and a wide one, that the buttons fit on one row, nothing overflows, right-to-left works and a translated hint can be followed; then the daily puzzle (solve, share, streak over days, no full-screen ad on the way back) | 28 + 432 + 20 passed |
| GitHub Actions | Both test sets, then the Android debug APK and release bundle, and a check of the package name, target API and label | see the badge |

## Project layout

```
www/                 the game (also published as the web version)
  game-core.js       rules, seeded deal, solver, hint planner (pure functions)
  app.js, index.html game screen
  i18n.js            interface text in 18 languages and the language choice
  ads.js             consent, banner, rewarded hints and full-screen ads (Android only)
  ads-config.js      ad unit IDs and ad rules
  privacy.html       privacy policy for the web and Android versions
android/             native Android project (Capacitor 9, target API 37, minimum Android 8)
store/               Play listing text, icon, feature graphic and screenshots
tests/               core, ad logic and end-to-end tests
tools/               icon and screenshot generators
```

## Build the Android app

Needs Node.js 24, JDK 21 and the Android SDK (Android Studio installs it).

```bash
npm ci
npx cap sync android            # copies www/ into the Android project
cd android
./gradlew assembleDebug         # app/build/outputs/apk/debug/app-debug.apk (install on a phone to test)
./gradlew bundleRelease         # app/build/outputs/bundle/release/app-release.aab (for Google Play)
```

Or download both from the latest run on the Actions tab (artifact `hue-tubes-android`).

## Release checklist (Google Play)

1. **AdMob.** Create the app in AdMob and three ad units (banner, rewarded, interstitial). Put the ad unit IDs in `www/ads-config.js`. Set your AdMob app ID as the `ADMOB_APP_ID` environment variable (or GitHub secret); until then the app uses Google's test IDs, which only show test ads.
2. **Upload key.** Create it once and keep it safe and private (never commit it):
   `keytool -genkeypair -v -keystore hue-tubes-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`
   Then build with `HUETUBES_KEYSTORE` (full path), `HUETUBES_KEYSTORE_PASSWORD`, `HUETUBES_KEY_ALIAS` and `HUETUBES_KEY_PASSWORD` set, or add them as GitHub secrets (the key file as base64 in `HUETUBES_KEYSTORE_BASE64`). Raise `VERSION_CODE` for every upload; CI uses the run number.
3. **Play Console.** Create the app, keep Play App Signing on, and upload the `.aab` to a closed test. New personal developer accounts must run a closed test with at least 12 testers opted in for 14 days in a row before applying for production.
4. **App content.** Privacy policy: `https://hue-tubes.netlify.app/privacy.html`. Ads: yes. Target audience: 13 and over. Content rating: complete the questionnaire (a puzzle with no violence). Advertising ID: yes, used by the ads SDK. Data safety: follow Google's [data disclosure for the Mobile Ads SDK](https://developers.google.com/admob/android/privacy/play-data-disclosure) (IP address, app interactions, diagnostics and device IDs, collected for advertising, analytics and fraud prevention, encrypted in transit); the game itself sends nothing.
5. **Store listing.** Text and graphics are in [store/](store/listing.md). After launch, publish an `app-ads.txt` file on the website you list in Play Console, as AdMob asks.

## Licence

MIT. Game, art and code by Ashhar Hussain.
