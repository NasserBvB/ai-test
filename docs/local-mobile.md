# Local mobile testing (CLI-first)

Run Expo product apps and the SwiftUI+Metal sandbox **without Android Studio**, using the Android SDK command-line tools and Xcode’s CLI (`xcodebuild` / `simctl`).

## One vocabulary

From the repo root (after `pnpm install` at root — only needed for these scripts):

| You say / want | Command |
| --- | --- |
| Check toolchain | `pnpm mobile:doctor` |
| Install Android SDK (no Android Studio) | `pnpm mobile:setup:android` |
| Prepare Xcode + Simulator (macOS) | `pnpm mobile:setup:ios` |
| List apps | `pnpm app list` |
| Install one Expo app | `pnpm app focus-utility install` |
| Create `.env` from example | `pnpm app focus-utility env` |
| Metro (dev client) | `pnpm app focus-utility start` |
| **Local Android build + run** | `pnpm app focus-utility run:android` |
| **Local iOS build + run** | `pnpm app focus-utility run:ios` |
| Browser UI only (no MAX ads) | `pnpm app focus-utility web` |
| Typecheck all Expo apps | `pnpm app:typecheck` |
| EAS cloud Android APK | `pnpm app focus-utility build:dev:android` |
| EAS iOS simulator build | `pnpm app focus-utility build:sim:ios` |
| Open Metal sandbox | `pnpm app shader-pulse open` |

Aliases work: `focus`, `spice`, `timber`, `shelf`, `numberlane`, `shader`.

Agents: when the user uses the phrases in the left column (or `pnpm app help`), run the matching right-hand command — do not invent alternate flows.

## Android (CLI only)

1. JDK 17+ (`java -version`)
2. `pnpm mobile:setup:android` — downloads Google **command-line tools only**, installs `platform-tools`, `build-tools`, emulator image, creates AVD `expo_cli_35`
3. `source ~/Library/Android/sdk/env.sh` (macOS) or `~/Android/Sdk/env.sh` (Linux)
4. Boot emulator: `emulator -avd expo_cli_35` (or plug in a device with USB debugging)
5. `pnpm app <name> install && pnpm app <name> env && pnpm app <name> run:android`

AppLovin MAX needs a **development build**. `run:android` / `run:ios` compile the native project locally (same outcome as a local EAS development build). Expo Go will not load MAX.

## iOS (Xcode CLI)

Requires a **Mac** with full **Xcode.app** (not only Command Line Tools).

1. Install Xcode from the App Store
2. `pnpm mobile:setup:ios` — points `xcode-select` at Xcode, accepts license, installs CocoaPods + XcodeGen, boots a Simulator
3. `pnpm app <name> install && pnpm app <name> env && pnpm app <name> run:ios`

From Linux / Cursor cloud: use `build:sim:ios` (EAS) or Expo Simulators; you cannot run `xcodebuild` there.

## SwiftUI + Metal (`apps/shader-pulse`)

Separate from Expo — native game sketch with a fragment shader.

```bash
pnpm mobile:setup:ios
pnpm app shader-pulse open   # or: run
```

## App map

See [`apps/README.md`](../apps/README.md).
