# Timber Clear

Original place_clear product forked from `templates/expo-utility`.

- Bundle ID: `com.nasserbvb.timberclear`
- Theme/copy/tunables: `config/product.json`
- Copyright: original name, art, levels, audio only. No third-party assets or trademarks.

## Build

```bash
export EXPO_TOKEN=...
cd apps/timber-clear
npm install
npx --yes eas-cli@latest init
npx --yes eas-cli@latest build -p android --profile development
```

## Local test (CLI)

```bash
pnpm app timber-clear install
pnpm app timber-clear env
pnpm app timber-clear run:android   # or run:ios on macOS
```

Docs: [`docs/local-mobile.md`](../../docs/local-mobile.md).
