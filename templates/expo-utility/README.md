# Expo utility template (AppLovin MAX)

Starter for a small Expo utility with distant product config + AppLovin MAX.

## Config distance

1. **Env secrets** — `.env` / EAS secrets (`EXPO_PUBLIC_APPLOVIN_*`, ad unit IDs)
2. **Remote JSON** — `EXPO_PUBLIC_PRODUCT_CONFIG_URL` or `config/product.json` → `remote.configUrl`
3. **Bundled JSON** — `config/product.json` (copied from `templates/shared/defaults`)
4. **Code** — screens only consume config via hooks/components

Theme, copy, session length, feature flags, and ad placements live in JSON, not in React files.

## First run

From the **repo root** (preferred):

```bash
pnpm app <copied-app-name> install
pnpm app <copied-app-name> env
pnpm app <copied-app-name> run:android   # or run:ios on macOS
```

Or inside this folder:

```bash
cp .env.example .env
# fill secrets; optionally set EXPO_PUBLIC_PRODUCT_CONFIG_URL

npm install
npx expo run:android   # CLI Android SDK — no Android Studio
# npx expo run:ios     # macOS + Xcode
```

Cloud alternative: `npm run build:dev:android` / `build:sim:ios` then `npm start`.

See [`docs/local-mobile.md`](../../docs/local-mobile.md).

## Layout

| Path | Role |
| --- | --- |
| `config/product.json` | Bundled distant product config |
| `src/config/` | Loader + React context |
| `src/theme/` | Theme from config |
| `src/components/` | Shared UI (`Screen`, `PrimaryButton`, `BannerSlot`) |
| `src/utils/` | `mergeDeep`, `formatTime`, cache |
| `src/ads/max.ts` | AppLovin MAX integration |

Expo Go cannot load AppLovin MAX — use a development build.
