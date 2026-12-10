# Focus Utility

First product app, forked from `templates/expo-utility`.

- Bundle IDs: `com.nasserbvb.focusutility`
- Config: `config/product.json` (+ optional remote URL / env secrets)
- Monetization: AppLovin MAX (development build required)

## Link + test build

```bash
export EXPO_TOKEN=...   # from https://expo.dev/settings/access-tokens
cd apps/focus-utility
npm install
npx --yes eas-cli@latest init
npx --yes eas-cli@latest build -p android --profile development
```

Install the APK from the EAS build page, then `npm start` and open the project in the development client.
