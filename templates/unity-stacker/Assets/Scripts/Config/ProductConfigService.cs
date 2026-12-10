using System;
using System.Collections;
using System.IO;
using UnityEngine;
using UnityEngine.Networking;

/// <summary>
/// Loads distant product JSON: optional remote URL, then StreamingAssets/product.json.
/// Secrets (ad unit IDs / SDK key) can still be overridden on MaxAdsBootstrap.
/// </summary>
public class ProductConfigService : MonoBehaviour
{
    public static ProductConfigService Instance { get; private set; }
    public static ProductConfig Config { get; private set; }

    [SerializeField] private string bundledFileName = "product.json";
    [SerializeField] private string remoteConfigUrlOverride = "";

    public event Action<ProductConfig> OnConfigReady;

    private void Awake()
    {
        if (Instance != null && Instance != this)
        {
            Destroy(gameObject);
            return;
        }

        Instance = this;
        DontDestroyOnLoad(gameObject);
        StartCoroutine(LoadConfig());
    }

    private IEnumerator LoadConfig()
    {
        var bundled = LoadBundled();
        Config = bundled;

        var remoteUrl = string.IsNullOrWhiteSpace(remoteConfigUrlOverride)
            ? bundled?.remote?.configUrl
            : remoteConfigUrlOverride;

        if (bundled != null &&
            bundled.features != null &&
            bundled.features.remoteConfigEnabled &&
            !string.IsNullOrWhiteSpace(remoteUrl))
        {
            using var request = UnityWebRequest.Get(remoteUrl);
            request.timeout = Mathf.Max(1, bundled.remote.timeoutMs / 1000);
            yield return request.SendWebRequest();

            if (request.result == UnityWebRequest.Result.Success)
            {
                try
                {
                    var remote = JsonUtility.FromJson<ProductConfig>(request.downloadHandler.text);
                    Config = MergePreferRemote(bundled, remote);
                }
                catch (Exception ex)
                {
                    Debug.LogWarning($"Remote product config parse failed: {ex.Message}");
                }
            }
            else if (!bundled.remote.fallbackToBundled)
            {
                Debug.LogWarning($"Remote product config failed: {request.error}");
            }
        }

        OnConfigReady?.Invoke(Config);
    }

    private ProductConfig LoadBundled()
    {
        var path = Path.Combine(Application.streamingAssetsPath, bundledFileName);
#if UNITY_ANDROID && !UNITY_EDITOR
        // Android StreamingAssets are inside the APK; use a sync fallback via UnityWebRequest in editor/desktop path above for simplicity.
#endif
        if (!File.Exists(path))
        {
            Debug.LogError($"Missing bundled product config at {path}");
            return new ProductConfig();
        }

        var json = File.ReadAllText(path);
        return JsonUtility.FromJson<ProductConfig>(json);
    }

    /// <summary>
    /// JsonUtility cannot deep-merge; prefer remote non-null sections when present.
    /// </summary>
    private static ProductConfig MergePreferRemote(ProductConfig bundled, ProductConfig remote)
    {
        if (remote == null) return bundled;
        if (!string.IsNullOrEmpty(remote.productId)) bundled.productId = remote.productId;
        if (remote.remote != null) bundled.remote = remote.remote;
        if (remote.app != null) bundled.app = remote.app;
        if (remote.brand != null) bundled.brand = remote.brand;
        if (remote.theme != null) bundled.theme = remote.theme;
        if (remote.copy != null) bundled.copy = remote.copy;
        if (remote.features != null) bundled.features = remote.features;
        if (remote.game != null) bundled.game = remote.game;
        if (remote.ads != null)
        {
            // Keep empty remote secret fields from wiping bundled/inspector values.
            if (remote.ads.placements != null) bundled.ads.placements = remote.ads.placements;
            if (remote.ads.retry != null) bundled.ads.retry = remote.ads.retry;
            if (!string.IsNullOrEmpty(remote.ads.sdkKey)) bundled.ads.sdkKey = remote.ads.sdkKey;
            if (!string.IsNullOrEmpty(remote.ads.interstitialAdUnitIdAndroid))
                bundled.ads.interstitialAdUnitIdAndroid = remote.ads.interstitialAdUnitIdAndroid;
            if (!string.IsNullOrEmpty(remote.ads.interstitialAdUnitIdIos))
                bundled.ads.interstitialAdUnitIdIos = remote.ads.interstitialAdUnitIdIos;
            if (!string.IsNullOrEmpty(remote.ads.rewardedAdUnitIdAndroid))
                bundled.ads.rewardedAdUnitIdAndroid = remote.ads.rewardedAdUnitIdAndroid;
            if (!string.IsNullOrEmpty(remote.ads.rewardedAdUnitIdIos))
                bundled.ads.rewardedAdUnitIdIos = remote.ads.rewardedAdUnitIdIos;
        }
        if (remote.legal != null) bundled.legal = remote.legal;
        return bundled;
    }
}
