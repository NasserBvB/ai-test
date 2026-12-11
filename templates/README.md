# Product templates

Reusable Expo / Unity bases with a shared distant config kit.

| Path | Stack |
| --- | --- |
| `shared/` | JSON defaults + schema (source of truth for theme/copy/tunables) |
| `expo-utility/` | Expo SDK 54 + Router + Dev Client + AppLovin MAX |
| `unity-stacker/` | Unity stacker scripts + AppLovin MAX |

Native Metal / SwiftUI experiments live under `apps/shader-pulse/` (not a copy-paste template yet).

## Workflow

1. Copy `shared/defaults/product*.json` into the app’s bundled config path.
2. Point `remote.configUrl` at a hosted JSON to change theme/copy/gameplay without a resubmit.
3. Keep SDK keys and ad unit IDs in env / Inspector — never in git.
4. Replace only the sample screen / art for a new product.

Ads stay off until keys are set. Expo Go cannot load AppLovin MAX.
