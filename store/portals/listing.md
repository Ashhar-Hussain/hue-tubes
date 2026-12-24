# Web game portals: itch.io and CrazyGames

Build both uploads with `python3 tools/build_portals.py` (creates `dist/hue-tubes-crazygames.zip` and `dist/hue-tubes-itch.zip`). Covers are made by `python3 tools/make_portal_covers.py` and are in this folder.

## itch.io (no ads)

1. Create a free itch.io account, then **Dashboard > Create new project**.
2. **Title:** Hue Tubes
3. **Short description:** A calm colour-sorting puzzle. Pour the marbles until every tube holds one colour.
4. **Kind of project:** HTML. Upload `hue-tubes-itch.zip` and tick **This file will be played in the browser**.
5. **Embed options:** viewport 480 x 854, tick **Mobile friendly** (orientation: portrait) and **Fullscreen button**.
6. **Pricing:** No payments (or "$0 or donate" once a payout method is set up).
7. **Description:** the text below. **Genre:** Puzzle. **Tags:** puzzle, casual, relaxing, colorful, sorting, singleplayer, minimalist.
8. **Cover image:** `itch-cover-630x500.png`. **Screenshots:** `../screen-1.png`, `../screen-2.png`, `../screen-3.png`.
9. Set **Visibility** to Public and save.

## CrazyGames (ads through the CrazyGames SDK, revenue share)

1. Create a developer account at developer.crazygames.com and choose **Submit a game**.
2. Upload `hue-tubes-crazygames.zip` as an **HTML5** game. The SDK (v3) is already integrated:
   - `gameplayStart` when a level starts or resumes, `gameplayStop` when it is solved or an ad starts, `happytime` for a three-star finish;
   - rewarded video only when the player asks for a second hint on a level (the first hint is free; if no video can be shown, the hint is free);
   - a midgame ad between levels at most every 3 levels, never before level 8 and never within 150 seconds of another ad (CrazyGames adds its own pacing);
   - sound is muted and input paused while an ad plays.
3. Test it in the Developer Portal preview (it shows demo ads), then submit for review.
4. **Covers:** `cover-landscape-1920x1080.png`, `cover-portrait-800x1200.png`, `cover-square-800x800.png`. **Preview videos** (both are required): `preview-landscape-1920x1080.mp4` and `preview-portrait-1080x1620.mp4`. Each opens on the cover, then shows level 11 solved at par with no sound, in 18 seconds. Re-record them with `node tools/record_preview.mjs` after the game changes.
5. **Category:** Puzzle. **Tags:** Color, Sorting, Casual, Relaxing, Mouse, Mobile. **Orientation:** portrait, mobile friendly; it also plays on desktop.
6. **Controls:** Click or tap a tube to pick up its top marbles, then click or tap another tube to pour. Buttons: Undo, Restart, Hint and +Tube (one extra empty tube per level).
7. **Languages:** the game follows the player's browser language (18 languages; Arabic and Urdu right to left). Tick these languages in the game's details if the portal asks which languages are supported.

## Description (both portals)

Hue Tubes is a calm colour-sorting puzzle. Click a tube, then click where to pour. Marbles can only land on the same colour or in an empty tube. Sort every tube to a single colour to win.

**Every level can be solved.** A built-in solver checks each level before you see it and sets its par, so there are no impossible deals. Level 1 starts with 3 colours, and the puzzles grow to 12 colours and two rows of tubes.

**A new puzzle every day.** The daily puzzle is the same for everyone: keep a streak and share your result.

**Help when you need it.** Hint shows the next move of a full solution, so following hints always finishes the level. Undo, Restart and one extra tube per level. Stars for finishing at or near par.

**Made to be comfortable.** Shapes on the marbles for colour-blind players, gentle sounds you can turn off, and no account or sign-in. Your progress is saved in your browser.

**Plays in your language.** The game speaks 18 languages, including Spanish, Portuguese, French, German, Russian, Turkish, Arabic, Urdu, Hindi, Indonesian, Chinese, Japanese and Korean, and picks yours automatically.
