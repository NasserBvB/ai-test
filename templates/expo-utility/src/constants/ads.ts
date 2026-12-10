import { Platform } from "react-native";
import type { ProductConfig } from "@/config/types";
import { bundledProductConfig } from "@/config/load-product-config";

function pickPlatform(android?: string, ios?: string) {
  return Platform.select({ android, ios, default: "" }) ?? "";
}

export function resolveAdsRuntime(config: ProductConfig = bundledProductConfig) {
  return {
    sdkKey: config.ads.sdkKey,
    interstitialAdUnitId: pickPlatform(
      config.ads.interstitialAdUnitIdAndroid,
      config.ads.interstitialAdUnitIdIos,
    ),
    rewardedAdUnitId: pickPlatform(
      config.ads.rewardedAdUnitIdAndroid,
      config.ads.rewardedAdUnitIdIos,
    ),
    bannerAdUnitId: pickPlatform(
      config.ads.bannerAdUnitIdAndroid,
      config.ads.bannerAdUnitIdIos,
    ),
    privacyPolicyUrl: config.legal.privacyPolicyUrl,
    termsOfServiceUrl: config.legal.termsOfServiceUrl,
    placements: config.ads.placements,
    retry: config.ads.retry,
    features: config.features,
  };
}

export type AdsRuntime = ReturnType<typeof resolveAdsRuntime>;
