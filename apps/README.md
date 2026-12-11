# Apps

Real products and sandboxes. Local CLI vocabulary: [`docs/local-mobile.md`](../docs/local-mobile.md) and [`AGENTS.md`](./AGENTS.md).

| App | Stack | Mechanic | Local test |
| --- | --- | --- | --- |
| `focus-utility/` | Expo + AppLovin MAX | focus timer | `pnpm app focus run:android` / `run:ios` |
| `spice-pour/` | Expo + AppLovin MAX | color_pour | `pnpm app spice run:android` / `run:ios` |
| `timber-clear/` | Expo + AppLovin MAX | place_clear | `pnpm app timber run:android` / `run:ios` |
| `shelf-reset/` | Expo + AppLovin MAX | tidy_sort | `pnpm app shelf run:android` / `run:ios` |
| `numberlane-daily/` | Expo + AppLovin MAX | daily_number | `pnpm app numberlane run:android` / `run:ios` |
| `crate-drop/` | Unity + AppLovin MAX | stacker | Open in Unity Hub |
| `shader-pulse/` | SwiftUI + Metal | pulse rings | `pnpm app shader open` (macOS) |

## Quick start (Expo)

```bash
pnpm mobile:doctor
pnpm mobile:setup:android    # once — CLI SDK, no Android Studio
pnpm mobile:setup:ios        # once — macOS + Xcode.app

pnpm app focus install
pnpm app focus env
pnpm app focus run:android   # or run:ios
```

Expo Go cannot load AppLovin MAX — use `run:*` or an EAS development / `ios-simulator` build.
