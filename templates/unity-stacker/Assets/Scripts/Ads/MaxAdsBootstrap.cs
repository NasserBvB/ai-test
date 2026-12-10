using UnityEngine;

/// <summary>
/// Initializes AppLovin MAX using distant product config when available.
/// Inspector fields remain as secret overrides (farthest from code).
/// Requires: https://github.com/AppLovin/AppLovin-MAX-Unity-Plugin
/// </summary>
public class MaxAdsBootstrap : MonoBehaviour
{
    public static MaxAdsBootstrap Instance { get; private set; }

    [Header("Secret overrides (preferred over JSON for keys)")]
    [SerializeField] private string androidInterstitialAdUnitId = "";
    [SerializeField] private string iosInterstitialAdUnitId = "";
    [SerializeField] private string androidRewardedAdUnitId = "";
    [SerializeField] private string iosRewardedAdUnitId = "";

    private string interstitialAdUnitId;
    private string rewardedAdUnitId;
    private int interstitialRetry;
    private int rewardedRetry;
    private bool rewardGranted;
    private bool featuresReady;
    private bool interstitialEnabled = true;
    private bool rewardedEnabled = true;

    public bool IsSdkReady { get; private set; }

    private void Awake()
    {
        if (Instance != null && Instance != this)
        {
            Destroy(gameObject);
            return;
        }

        Instance = this;
        DontDestroyOnLoad(gameObject);
    }

    private void OnEnable()
    {
        if (ProductConfigService.Instance != null)
        {
            ProductConfigService.Instance.OnConfigReady += OnConfig;
        }
        if (ProductConfigService.Config != null)
        {
            OnConfig(ProductConfigService.Config);
        }
        else
        {
            ResolveUnitIds(null);
            BeginSdk();
        }
    }

    private void OnDisable()
    {
        if (ProductConfigService.Instance != null)
        {
            ProductConfigService.Instance.OnConfigReady -= OnConfig;
        }
    }

    private void OnConfig(ProductConfig config)
    {
        interstitialEnabled = config?.features == null || config.features.interstitialEnabled;
        rewardedEnabled = config?.features == null || config.features.rewardedEnabled;
        ResolveUnitIds(config);
        if (!featuresReady)
        {
            featuresReady = true;
            BeginSdk();
        }
    }

    private void ResolveUnitIds(ProductConfig config)
    {
#if UNITY_IOS
        interstitialAdUnitId = FirstNonEmpty(
            iosInterstitialAdUnitId,
            config?.ads?.interstitialAdUnitIdIos);
        rewardedAdUnitId = FirstNonEmpty(
            iosRewardedAdUnitId,
            config?.ads?.rewardedAdUnitIdIos);
#else
        interstitialAdUnitId = FirstNonEmpty(
            androidInterstitialAdUnitId,
            config?.ads?.interstitialAdUnitIdAndroid);
        rewardedAdUnitId = FirstNonEmpty(
            androidRewardedAdUnitId,
            config?.ads?.rewardedAdUnitIdAndroid);
#endif
    }

    private static string FirstNonEmpty(params string[] values)
    {
        foreach (var value in values)
        {
            if (!string.IsNullOrWhiteSpace(value)) return value;
        }
        return string.Empty;
    }

    private void BeginSdk()
    {
#if APPLOVIN_MAX
        MaxSdkCallbacks.OnSdkInitializedEvent += OnSdkInitialized;
        MaxSdk.InitializeSdk();
#else
        Debug.LogWarning(
            "AppLovin MAX plugin not detected. Define APPLOVIN_MAX after importing the official Unity plugin.");
        IsSdkReady = false;
#endif
    }

#if APPLOVIN_MAX
    private void OnSdkInitialized(MaxSdkBase.SdkConfiguration configuration)
    {
        IsSdkReady = true;
        if (interstitialEnabled) InitializeInterstitial();
        if (rewardedEnabled) InitializeRewarded();
    }

    private void InitializeInterstitial()
    {
        MaxSdkCallbacks.Interstitial.OnAdLoadedEvent += (_, __) => interstitialRetry = 0;
        MaxSdkCallbacks.Interstitial.OnAdLoadFailedEvent += (_, __) =>
        {
            interstitialRetry++;
            var maxAttempts = ProductConfigService.Config?.ads?.retry?.maxAttempts ?? 6;
            var delay = Mathf.Pow(2, Mathf.Min(maxAttempts, interstitialRetry));
            Invoke(nameof(LoadInterstitial), delay);
        };
        MaxSdkCallbacks.Interstitial.OnAdDisplayFailedEvent += (_, __, ___) => LoadInterstitial();
        MaxSdkCallbacks.Interstitial.OnAdHiddenEvent += (_, __) => LoadInterstitial();
        LoadInterstitial();
    }

    private void InitializeRewarded()
    {
        MaxSdkCallbacks.Rewarded.OnAdLoadedEvent += (_, __) => rewardedRetry = 0;
        MaxSdkCallbacks.Rewarded.OnAdLoadFailedEvent += (_, __) =>
        {
            rewardedRetry++;
            var maxAttempts = ProductConfigService.Config?.ads?.retry?.maxAttempts ?? 6;
            var delay = Mathf.Pow(2, Mathf.Min(maxAttempts, rewardedRetry));
            Invoke(nameof(LoadRewarded), delay);
        };
        MaxSdkCallbacks.Rewarded.OnAdDisplayFailedEvent += (_, __, ___) => LoadRewarded();
        MaxSdkCallbacks.Rewarded.OnAdHiddenEvent += (_, __) => LoadRewarded();
        MaxSdkCallbacks.Rewarded.OnAdReceivedRewardEvent += (_, __, ___) => rewardGranted = true;
        LoadRewarded();
    }

    private void LoadInterstitial()
    {
        if (!string.IsNullOrEmpty(interstitialAdUnitId))
        {
            MaxSdk.LoadInterstitial(interstitialAdUnitId);
        }
    }

    private void LoadRewarded()
    {
        if (!string.IsNullOrEmpty(rewardedAdUnitId))
        {
            MaxSdk.LoadRewardedAd(rewardedAdUnitId);
        }
    }
#endif

    public bool TryShowInterstitial(string placement = "game_over")
    {
        if (!interstitialEnabled) return false;
#if APPLOVIN_MAX
        if (!IsSdkReady || string.IsNullOrEmpty(interstitialAdUnitId) ||
            !MaxSdk.IsInterstitialReady(interstitialAdUnitId))
        {
            return false;
        }

        MaxSdk.ShowInterstitial(interstitialAdUnitId, placement);
        return true;
#else
        Debug.Log($"[Ads] Interstitial skipped ({placement}) — MAX not linked.");
        return false;
#endif
    }

    public void TryShowRewarded(System.Action<bool> onFinished, string placement = "continue")
    {
        if (!rewardedEnabled)
        {
            onFinished?.Invoke(false);
            return;
        }
#if APPLOVIN_MAX
        if (!IsSdkReady || string.IsNullOrEmpty(rewardedAdUnitId) ||
            !MaxSdk.IsRewardedAdReady(rewardedAdUnitId))
        {
            onFinished?.Invoke(false);
            return;
        }

        rewardGranted = false;

        void OnHidden(string adUnitId, MaxSdkBase.AdInfo adInfo)
        {
            MaxSdkCallbacks.Rewarded.OnAdHiddenEvent -= OnHidden;
            onFinished?.Invoke(rewardGranted);
        }

        MaxSdkCallbacks.Rewarded.OnAdHiddenEvent += OnHidden;
        MaxSdk.ShowRewardedAd(rewardedAdUnitId, placement);
#else
        Debug.Log($"[Ads] Rewarded skipped ({placement}) — MAX not linked.");
        onFinished?.Invoke(false);
#endif
    }
}
