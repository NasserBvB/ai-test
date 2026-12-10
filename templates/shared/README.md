# Shared product kit

JSON-first config shared by Expo and Unity templates. Screens and gameplay should read values from config, not hardcode them.

## Distance order (closest → farthest)

1. **Secrets / store IDs** — environment variables (`EXPO_PUBLIC_*`, Unity Inspector / CI secrets). Never commit real keys.
2. **Remote product JSON** — `remote.configUrl` (CDN / gist / your API). Fetched at runtime, cached by TTL.
3. **Bundled defaults** — `defaults/product.json` or `defaults/product.unity.json`.
4. **Code** — only structure, not content. Theme tokens, copy, timings, placements, feature flags live in JSON.

## Files

| Path | Role |
| --- | --- |
| `defaults/product.json` | Expo utility defaults |
| `defaults/product.unity.json` | Unity stacker defaults |
| `schema/product.schema.json` | Shape documentation |

Copy the matching defaults file into the app (`expo-utility/config/product.json`, `unity-stacker/Assets/StreamingAssets/product.json`) when you fork a product. Point `remote.configUrl` at a hosted JSON to change theme, copy, and gameplay without a store release.

Copy key `continueLabel` is used instead of `continue` so Unity `JsonUtility` can deserialize the file.
