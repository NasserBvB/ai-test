# Product templates

Reusable bases for the morning idea loop. Copy one folder into a new repo (or sibling directory), rename the package / bundle id, then replace the sample product UI.

| Template | Stack | Monetization |
| --- | --- | --- |
| `expo-utility/` | Expo SDK 54 + Router + Dev Client | AppLovin MAX interstitial, rewarded, banner |
| `unity-stacker/` | Unity 2D stacker scripts | AppLovin MAX interstitial + rewarded continue |

## Workflow

1. Morning DM suggests an Expo utility or Unity game.
2. Copy the matching template.
3. Swap the sample screen/theme for that idea.
4. Fill AppLovin keys and ship a development build.

Ads stay off until SDK keys are set. Expo Go cannot load AppLovin MAX — use a development build.
