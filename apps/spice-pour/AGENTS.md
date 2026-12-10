# Expo utility template notes

- Routes in `src/app`. Screens in `src/screens`.
- Do not hardcode theme, copy, timings, or ad placements — edit `config/product.json` or remote config.
- Shared UI: `src/components`. Shared utils: `src/utils`. Theme: `src/theme`.
- AppLovin: `src/ads/max.ts`. Initialize only after product config resolves.
- Expo Go cannot load `react-native-applovin-max` — use a development build.
