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
