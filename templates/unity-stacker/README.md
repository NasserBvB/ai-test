# Unity stacker template (AppLovin MAX)

One-tap stacker starter with ad placement already decided:

- Interstitial on game over
- Rewarded only when the player taps Continue

## Setup in Unity

1. Open this folder in Unity Hub (Unity 6 recommended; 2022 LTS also fine).
2. Create a simple scene:
   - Empty `Game` object → add `StackerController`
   - Child sprite named `MovingBlock` (BoxCollider2D optional) → assign to `movingBlock`
   - Main Camera → assign to `cameraTarget` (or leave empty)
   - UI Canvas with score text + game-over panel → `HudController`
   - Empty `Ads` object → add `MaxAdsBootstrap`
3. Import [AppLovin MAX Unity Plugin](https://github.com/AppLovin/AppLovin-MAX-Unity-Plugin).
4. AppLovin → Integration Manager → paste your SDK key.
5. Player Settings → Scripting Define Symbols → add `APPLOVIN_MAX`.
6. Paste Android/iOS ad unit IDs on `MaxAdsBootstrap`.

## Theme / reskin

Change sprite colors, block shape, and store listing. Keep your own name and art. Do not copy another commercial game's assets or listing.

## Docs

- [Unity MAX integration](https://support-preview.axon.ai/en/max/unity/overview/integration)
- [Interstitials](https://support-preview.axon.ai/en/max/unity/ad-formats/interstitial-ads)
