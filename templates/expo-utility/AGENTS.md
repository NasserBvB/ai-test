# Expo utility template notes

- Routes live in `src/app`. Screen bodies live in `src/screens`.
- AppLovin helpers: `src/ads/max.ts` and `src/constants/ads.ts`.
- Never show an interstitial on every tap. Use session/level breaks. Rewarded ads are opt-in only.
- Expo Go cannot load `react-native-applovin-max`. Use a development build (`eas.json` profile `development`).
- Replace the focus timer product UI; keep the ads module.
