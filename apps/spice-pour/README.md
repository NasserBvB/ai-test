# Spice Pour

Original color_pour product forked from `templates/expo-utility`.

- Bundle ID: `com.nasserbvb.spicepour`
- Theme/copy/tunables: `config/product.json`
- Copyright: original name, art, levels, audio only. No third-party assets or trademarks.

## Build

```bash
export EXPO_TOKEN=...
cd apps/spice-pour
npm install
npx --yes eas-cli@latest init
npx --yes eas-cli@latest build -p android --profile development
```

## Local test (CLI)

```bash
pnpm app spice-pour install
pnpm app spice-pour env
pnpm app spice-pour run:android   # or run:ios on macOS
```

Docs: [`docs/local-mobile.md`](../../docs/local-mobile.md).
