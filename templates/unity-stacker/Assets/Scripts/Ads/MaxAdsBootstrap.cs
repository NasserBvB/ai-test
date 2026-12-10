using UnityEngine;

/// <summary>
/// Initializes AppLovin MAX at launch and preloads interstitial + rewarded ads.
/// Requires the official AppLovin MAX Unity plugin:
/// https://github.com/AppLovin/AppLovin-MAX-Unity-Plugin
/// Set your SDK key in AppLovin → Integration Manager, and paste ad unit IDs below.
/// </summary>
public class MaxAdsBootstrap : MonoBehaviour
{
    public static MaxAdsBootstrap Instance { get; private set; }

    [Header("Ad Unit IDs")]
    [SerializeField] private string androidInterstitialAdUnitId = "ANDROID_INTERSTITIAL_ID";
    [SerializeField] private string iosInterstitialAdUnitId = "IOS_INTERSTITIAL_ID";
    [SerializeField] private string androidRewardedAdUnitId = "ANDROID_REWARDED_ID";
    [SerializeField] private string iosRewardedAdUnitId = "IOS_REWARDED_ID";

    private string interstitialAdUnitId;
    private string rewardedAdUnitId;
    private int interstitialRetry;
    private int rewardedRetry;
    private bool rewardGranted;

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

#if UNITY_IOS
        interstitialAdUnitId = iosInterstitialAdUnitId;
        rewardedAdUnitId = iosRewardedAdUnitId;
#else
        interstitialAdUnitId = androidInterstitialAdUnitId;
        rewardedAdUnitId = androidRewardedAdUnitId;
#endif
    }

    private void Start()
    {
#if APPLOVIN_MAX
        MaxSdkCallbacks.OnSdkInitializedEvent += OnSdkInitialized;
        MaxSdk.InitializeSdk();
#else
        Debug.LogWarning(
            "AppLovin MAX plugin not detected. Define APPLOVIN_MAX after importing the official Unity plugin, " +
            "or rely on the Integration Manager which ships MaxSdk.");
        // Soft-ready so the game loop still runs in the Editor without ads.
        IsSdkReady = false;
#endif
    }

#if APPLOVIN_MAX
    private void OnSdkInitialized(MaxSdkBase.SdkConfiguration configuration)
    {
        IsSdkReady = true;
        InitializeInterstitial();
        InitializeRewarded();
    }

    private void InitializeInterstitial()
    {
        MaxSdkCallbacks.Interstitial.OnAdLoadedEvent += (_, __) => interstitialRetry = 0;
        MaxSdkCallbacks.Interstitial.OnAdLoadFailedEvent += (_, __) =>
        {
            interstitialRetry++;
            var delay = Mathf.Pow(2, Mathf.Min(6, interstitialRetry));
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
            var delay = Mathf.Pow(2, Mathf.Min(6, rewardedRetry));
            Invoke(nameof(LoadRewarded), delay);
        };
        MaxSdkCallbacks.Rewarded.OnAdDisplayFailedEvent += (_, __, ___) => LoadRewarded();
        MaxSdkCallbacks.Rewarded.OnAdHiddenEvent += (_, __) => LoadRewarded();
        MaxSdkCallbacks.Rewarded.OnAdReceivedRewardEvent += (_, __, ___) => rewardGranted = true;
        LoadRewarded();
    }

    private void LoadInterstitial()
    {
        MaxSdk.LoadInterstitial(interstitialAdUnitId);
    }

    private void LoadRewarded()
    {
        MaxSdk.LoadRewardedAd(rewardedAdUnitId);
    }
#endif

    /// <summary>Show only at a natural break such as game over.</summary>
    public bool TryShowInterstitial(string placement = "game_over")
    {
#if APPLOVIN_MAX
        if (!IsSdkReady || !MaxSdk.IsInterstitialReady(interstitialAdUnitId))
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

    /// <summary>Show only when the player opts in (continue / extra life).</summary>
    public void TryShowRewarded(System.Action<bool> onFinished, string placement = "continue")
    {
#if APPLOVIN_MAX
        if (!IsSdkReady || !MaxSdk.IsRewardedAdReady(rewardedAdUnitId))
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
