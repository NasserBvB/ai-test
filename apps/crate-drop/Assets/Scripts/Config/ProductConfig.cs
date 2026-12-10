using System;

[Serializable]
public class ProductRemoteConfig
{
    public string configUrl;
    public int cacheTtlSeconds = 3600;
    public int timeoutMs = 4000;
    public bool fallbackToBundled = true;
}

[Serializable]
public class ProductAppConfig
{
    public string displayName;
    public string slug;
    public string version;
    public string bundleIdIos;
    public string bundleIdAndroid;
}

[Serializable]
public class ProductBrandConfig
{
    public string name;
    public string tagline;
    public string storeShortDescription;
}

[Serializable]
public class ProductThemeColors
{
    public string background;
    public string surface;
    public string text;
    public string muted;
    public string accent;
    public string warning;
    public string danger;
    public string bannerBackground;
}

[Serializable]
public class ProductThemeConfig
{
    public ProductThemeColors colors;
}

[Serializable]
public class ProductCopyConfig
{
    public string start;
    public string pause;
    public string reset;
    public string continueLabel;
    public string restart;
    public string gameOver;
    public string watchAdForBonus;
    public string adsReady;
    public string adsInitializing;
    public string openDebugger;
    public string bonusTipReward;
    public string bonusTipUnavailable;
    public string sessionsFinished;
}

[Serializable]
public class ProductFeaturesConfig
{
    public bool bannerEnabled;
    public bool interstitialEnabled;
    public bool rewardedEnabled;
    public bool mediationDebuggerEnabled;
    public bool remoteConfigEnabled = true;
}

[Serializable]
public class ProductGameConfig
{
    public float startWidth = 2.4f;
    public float moveRange = 2.2f;
    public float baseSpeed = 2.2f;
    public float speedStep = 0.08f;
    public float perfectTolerance = 0.08f;
    public float blockStepY = 0.55f;
    public float cameraOffsetY = 1.5f;
    public float cameraLerp = 8f;
}

[Serializable]
public class ProductAdPlacements
{
    public string interstitialOnSessionComplete;
    public string interstitialOnGameOver;
    public string rewardedBonusTip;
    public string rewardedContinue;
}

[Serializable]
public class ProductAdRetry
{
    public int maxAttempts = 6;
    public int baseDelaySeconds = 2;
    public int maxDelaySeconds = 64;
}

[Serializable]
public class ProductAdsConfig
{
    public ProductAdPlacements placements;
    public ProductAdRetry retry;
    public string sdkKey;
    public string interstitialAdUnitIdAndroid;
    public string interstitialAdUnitIdIos;
    public string rewardedAdUnitIdAndroid;
    public string rewardedAdUnitIdIos;
    public string bannerAdUnitIdAndroid;
    public string bannerAdUnitIdIos;
}

[Serializable]
public class ProductLegalConfig
{
    public string privacyPolicyUrl;
    public string termsOfServiceUrl;
}

[Serializable]
public class ProductConfig
{
    public int schemaVersion = 1;
    public string productId;
    public string platform;
    public ProductRemoteConfig remote;
    public ProductAppConfig app;
    public ProductBrandConfig brand;
    public ProductThemeConfig theme;
    public ProductCopyConfig copy;
    public ProductFeaturesConfig features;
    public ProductGameConfig game;
    public ProductAdsConfig ads;
    public ProductLegalConfig legal;
}
