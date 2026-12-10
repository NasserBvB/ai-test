import Constants from "expo-constants";
import bundledProduct from "../../config/product.json";
import type { ProductConfig } from "@/config/types";
import { mergeDeep } from "@/utils/merge-deep";
import { configCache } from "@/utils/storage";

const CACHE_KEY = "product-config-cache-v1";

type Extra = {
  productConfigUrl?: string;
  applovinSdkKey?: string;
  interstitialAdUnitIdAndroid?: string;
  interstitialAdUnitIdIos?: string;
  rewardedAdUnitIdAndroid?: string;
  rewardedAdUnitIdIos?: string;
  bannerAdUnitIdAndroid?: string;
  bannerAdUnitIdIos?: string;
  privacyPolicyUrl?: string;
  termsOfServiceUrl?: string;
};

function envOverrides(): Partial<ProductConfig> {
  const extra = (Constants.expoConfig?.extra ?? {}) as Extra;
  return {
    remote: {
      ...(bundledProduct as ProductConfig).remote,
      configUrl:
        extra.productConfigUrl ||
        process.env.EXPO_PUBLIC_PRODUCT_CONFIG_URL ||
        (bundledProduct as ProductConfig).remote.configUrl,
    },
    ads: {
      ...(bundledProduct as ProductConfig).ads,
      sdkKey:
        extra.applovinSdkKey ||
        process.env.EXPO_PUBLIC_APPLOVIN_SDK_KEY ||
        (bundledProduct as ProductConfig).ads.sdkKey,
      interstitialAdUnitIdAndroid:
        extra.interstitialAdUnitIdAndroid ||
        process.env.EXPO_PUBLIC_INTERSTITIAL_AD_UNIT_ID_ANDROID ||
        "",
      interstitialAdUnitIdIos:
        extra.interstitialAdUnitIdIos ||
        process.env.EXPO_PUBLIC_INTERSTITIAL_AD_UNIT_ID_IOS ||
        "",
      rewardedAdUnitIdAndroid:
        extra.rewardedAdUnitIdAndroid ||
        process.env.EXPO_PUBLIC_REWARDED_AD_UNIT_ID_ANDROID ||
        "",
      rewardedAdUnitIdIos:
        extra.rewardedAdUnitIdIos ||
        process.env.EXPO_PUBLIC_REWARDED_AD_UNIT_ID_IOS ||
        "",
      bannerAdUnitIdAndroid:
        extra.bannerAdUnitIdAndroid ||
        process.env.EXPO_PUBLIC_BANNER_AD_UNIT_ID_ANDROID ||
        "",
      bannerAdUnitIdIos:
        extra.bannerAdUnitIdIos ||
        process.env.EXPO_PUBLIC_BANNER_AD_UNIT_ID_IOS ||
        "",
    },
    legal: {
      privacyPolicyUrl:
        extra.privacyPolicyUrl ||
        process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL ||
        (bundledProduct as ProductConfig).legal.privacyPolicyUrl,
      termsOfServiceUrl:
        extra.termsOfServiceUrl ||
        process.env.EXPO_PUBLIC_TERMS_OF_SERVICE_URL ||
        (bundledProduct as ProductConfig).legal.termsOfServiceUrl,
    },
  };
}

async function fetchRemoteConfig(
  url: string,
  timeoutMs: number,
): Promise<Partial<ProductConfig> | null> {
  if (!url) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;
    return (await response.json()) as Partial<ProductConfig>;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Resolve product config from farthest sources first for secrets,
 * then remote JSON, then bundled defaults.
 */
export async function loadProductConfig(): Promise<ProductConfig> {
  const withEnv = mergeDeep(
    bundledProduct as ProductConfig,
    envOverrides(),
  );

  if (!withEnv.features.remoteConfigEnabled || !withEnv.remote.configUrl) {
    return withEnv;
  }

  const cachedRaw = await configCache.get(CACHE_KEY);
  if (cachedRaw) {
    try {
      const cached = JSON.parse(cachedRaw) as {
        savedAt: number;
        config: ProductConfig;
      };
      const ageMs = Date.now() - cached.savedAt;
      if (ageMs < withEnv.remote.cacheTtlSeconds * 1000) {
        return mergeDeep(cached.config, envOverrides());
      }
    } catch {
      // ignore bad cache
    }
  }

  const remote = await fetchRemoteConfig(
    withEnv.remote.configUrl,
    withEnv.remote.timeoutMs,
  );

  if (!remote) {
    return withEnv.remote.fallbackToBundled ? withEnv : withEnv;
  }

  const merged = mergeDeep(mergeDeep(withEnv, remote), envOverrides());
  await configCache.set(
    CACHE_KEY,
    JSON.stringify({ savedAt: Date.now(), config: merged }),
  );
  return merged;
}

export const bundledProductConfig = bundledProduct as ProductConfig;
