import { Platform } from "react-native";
import Constants from "expo-constants";

type Extra = {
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

const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

function pickPlatform(android?: string, ios?: string) {
  return Platform.select({ android, ios, default: "" }) ?? "";
}

export const adsConfig = {
  sdkKey: extra.applovinSdkKey ?? "",
  interstitialAdUnitId: pickPlatform(
    extra.interstitialAdUnitIdAndroid,
    extra.interstitialAdUnitIdIos,
  ),
  rewardedAdUnitId: pickPlatform(
    extra.rewardedAdUnitIdAndroid,
    extra.rewardedAdUnitIdIos,
  ),
  bannerAdUnitId: pickPlatform(
    extra.bannerAdUnitIdAndroid,
    extra.bannerAdUnitIdIos,
  ),
  privacyPolicyUrl: extra.privacyPolicyUrl ?? "https://example.com/privacy",
  termsOfServiceUrl: extra.termsOfServiceUrl ?? "https://example.com/terms",
};

export const hasSdkKey = Boolean(adsConfig.sdkKey.trim());
