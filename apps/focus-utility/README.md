# Focus Utility

First product app, forked from `templates/expo-utility`.

- Bundle IDs: `com.nasserbvb.focusutility`
- Config: `config/product.json` (+ optional remote URL / env secrets)
- Monetization: AppLovin MAX (development build required)

## Local test (CLI)

From repo root:

```bash
pnpm app focus install
pnpm app focus env
pnpm app focus run:android   # Android SDK CLI — no Android Studio
pnpm app focus run:ios       # macOS + Xcode
```

## EAS cloud build

```bash
export EXPO_TOKEN=...   # from https://expo.dev/settings/access-tokens
pnpm app focus build:dev:android
# or: pnpm app focus build:sim:ios
pnpm app focus start
```

See [`docs/local-mobile.md`](../../docs/local-mobile.md).
