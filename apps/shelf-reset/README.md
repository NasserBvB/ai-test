# Shelf Reset

Original tidy_sort product forked from `templates/expo-utility`.

- Bundle ID: `com.nasserbvb.shelfreset`
- Theme/copy/tunables: `config/product.json`
- Copyright: original name, art, levels, audio only. No third-party assets or trademarks.

## Build

```bash
export EXPO_TOKEN=...
cd apps/shelf-reset
npm install
npx --yes eas-cli@latest init
npx --yes eas-cli@latest build -p android --profile development
```

## Local test (CLI)

```bash
pnpm app shelf-reset install
pnpm app shelf-reset env
pnpm app shelf-reset run:android   # or run:ios on macOS
```

Docs: [`docs/local-mobile.md`](../../docs/local-mobile.md).
