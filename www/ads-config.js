// Ad settings for the Android app. The web version never shows ads.
//
// The ad unit IDs below are Google's public test IDs. They always show labelled test ads and
// earn nothing, so they are safe while you build and test. Before a Play Store release, replace
// them with the ad unit IDs from your own AdMob account, and set your AdMob app ID as
// ADMOB_APP_ID (see README, "Release checklist").
export const AD_UNITS = {
  banner: "ca-app-pub-3940256099942544/9214589741",
  rewarded: "ca-app-pub-3940256099942544/5224354917",
  interstitial: "ca-app-pub-3940256099942544/1033173712",
};

export const AD_RULES = {
  freeHintsPerLevel: 1,        // free hints on each level; after that a hint costs one short video
  interstitialEveryLevels: 3,  // one full-screen ad after every 3 solved levels (0 turns them off)
  interstitialFromLevel: 8,    // never before this level, so new players are not interrupted
  interstitialMinSeconds: 150, // and never sooner than this after the last full-screen ad
};

export const TEST_PREFIX = "ca-app-pub-3940256099942544/";
