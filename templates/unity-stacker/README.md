# Unity stacker template (AppLovin MAX)

One-tap stacker with distant product JSON and MAX placements.

## Config distance

1. **Inspector secrets** on `MaxAdsBootstrap` (SDK key via Integration Manager; ad unit IDs in the component)
2. **Remote JSON** — `product.remote.configUrl` or override on `ProductConfigService`
3. **Bundled JSON** — `Assets/StreamingAssets/product.json`
4. **Code** — gameplay / UI read `ProductConfigService.Config`

## Setup

1. Open in Unity Hub.
2. Add `ProductConfigService` to a bootstrap object (loads before ads/game).
3. Wire `StackerController`, `HudController`, `MaxAdsBootstrap` as before.
4. Import [AppLovin MAX Unity Plugin](https://github.com/AppLovin/AppLovin-MAX-Unity-Plugin).
5. Add scripting define `APPLOVIN_MAX`.
6. Paste secret ad unit IDs on `MaxAdsBootstrap` (preferred over committing them in JSON).

Shared defaults live in `templates/shared/defaults/product.unity.json`.
