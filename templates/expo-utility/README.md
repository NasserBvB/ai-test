# Expo utility template (AppLovin MAX)

Starter for a small Expo utility app with AppLovin MAX already wired:

- Interstitial at a natural break (focus session complete)
- Rewarded ad only when the user opts in
- Optional banner on the home screen
- Expo development client + EAS profiles (Expo Go cannot load MAX)

## First run

```bash
cp .env.example .env
# fill EXPO_PUBLIC_APPLOVIN_SDK_KEY and ad unit IDs

npm install
npx expo prebuild
npx eas build --profile development --platform android
```

Then start Metro against the development build:

```bash
npm start
```

## Replace the sample product

The focus timer in `src/screens/home` is only a placeholder. Keep:

- `src/ads/max.ts` for initialization and show helpers
- `src/constants/ads.ts` for unit IDs from env / `app.config.ts`
- the placement rule: interstitial on a break, rewarded on an explicit tap

## Keys

| Value | Where |
| --- | --- |
| SDK key | AppLovin → Account → General → Keys |
| Ad unit IDs | AppLovin → MAX → Ad Units |
| AdMob app IDs | Required in `app.config.ts` when `google` is in `networks` |

Docs: [React Native MAX](https://support-preview.axon.ai/en/max/react-native/overview/integration)
