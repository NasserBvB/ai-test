# Numberlane Daily

Original daily_number product forked from `templates/expo-utility`.

- Bundle ID: `com.nasserbvb.numberlane`
- Theme/copy/tunables: `config/product.json`
- Copyright: original name, art, levels, audio only. No third-party assets or trademarks.

## Build

```bash
export EXPO_TOKEN=...
cd apps/numberlane-daily
npm install
npx --yes eas-cli@latest init
npx --yes eas-cli@latest build -p android --profile development
```

## Local test (CLI)

```bash
pnpm app numberlane-daily install
pnpm app numberlane-daily env
pnpm app numberlane-daily run:android   # or run:ios on macOS
```

Docs: [`docs/local-mobile.md`](../../docs/local-mobile.md).
