# Mobile apps — agent command map

When the user asks to test or set up mobile locally, use these exact commands from the **repo root**. Do not invent parallel scripts.

## Toolchain

| Intent | Command |
| --- | --- |
| Doctor / check env | `pnpm mobile:doctor` |
| Android CLI SDK (no Android Studio) | `pnpm mobile:setup:android` |
| Xcode / Simulator CLI (macOS) | `pnpm mobile:setup:ios` |
| Help / vocabulary | `pnpm app help` |
| List apps | `pnpm app list` |

## Expo product apps

Apps: `focus-utility`, `spice-pour`, `timber-clear`, `shelf-reset`, `numberlane-daily`  
Aliases: `focus`, `spice`, `timber`, `shelf`, `numberlane`

| Intent | Command |
| --- | --- |
| Install deps | `pnpm app <app> install` |
| Ensure `.env` | `pnpm app <app> env` |
| Start Metro (dev client) | `pnpm app <app> start` |
| Local Android run | `pnpm app <app> run:android` |
| Local iOS run | `pnpm app <app> run:ios` |
| Web preview | `pnpm app <app> web` |
| Typecheck one / all | `pnpm app <app> typecheck` / `pnpm app:typecheck` |
| EAS Android APK | `pnpm app <app> build:dev:android` |
| EAS iOS sim build | `pnpm app <app> build:sim:ios` |

Expo Go cannot load AppLovin MAX — always prefer `run:*` or an EAS development / ios-simulator build.

## Native Metal sandbox

| Intent | Command |
| --- | --- |
| Open in Xcode | `pnpm app shader-pulse open` |
| Build + launch Simulator | `pnpm app shader-pulse run` |

## Host limits

- **Linux / cloud VM:** Android CLI setup may work; **iOS/Xcode will not**. Prefer EAS `build:sim:ios` or Expo Simulators.
- **macOS:** full local loop for Android + iOS + `shader-pulse`.
