import {
  AppLovinMAX,
  InterstitialAd,
  RewardedAd,
  type AdInfo,
  type AdLoadFailedInfo,
  type Configuration,
} from "react-native-applovin-max";
import type { ProductConfig } from "@/config/types";
import { resolveAdsRuntime, type AdsRuntime } from "@/constants/ads";

type InitResult =
  | { ok: true; configuration: Configuration }
  | { ok: false; reason: string };

let initialized = false;
let initializing: Promise<InitResult> | null = null;
let runtime: AdsRuntime | null = null;

function attachInterstitialListeners(ads: AdsRuntime) {
  let retryAttempt = 0;
  const adUnitId = ads.interstitialAdUnitId;
  if (!adUnitId) return;

  InterstitialAd.addAdLoadedEventListener((_adInfo: AdInfo) => {
    retryAttempt = 0;
  });

  InterstitialAd.addAdLoadFailedEventListener((_error: AdLoadFailedInfo) => {
    retryAttempt += 1;
    if (retryAttempt > ads.retry.maxAttempts) return;
    const retryDelay = Math.min(
      ads.retry.maxDelaySeconds,
      Math.pow(ads.retry.baseDelaySeconds, Math.min(ads.retry.maxAttempts, retryAttempt)),
    );
    setTimeout(() => InterstitialAd.loadAd(adUnitId), retryDelay * 1000);
  });

  InterstitialAd.addAdFailedToDisplayEventListener(() => {
    InterstitialAd.loadAd(adUnitId);
  });

  InterstitialAd.addAdHiddenEventListener(() => {
    InterstitialAd.loadAd(adUnitId);
  });
}

function attachRewardedListeners(ads: AdsRuntime) {
  let retryAttempt = 0;
  const adUnitId = ads.rewardedAdUnitId;
  if (!adUnitId) return;

  RewardedAd.addAdLoadedEventListener((_adInfo: AdInfo) => {
    retryAttempt = 0;
  });

  RewardedAd.addAdLoadFailedEventListener((_error: AdLoadFailedInfo) => {
    retryAttempt += 1;
    if (retryAttempt > ads.retry.maxAttempts) return;
    const retryDelay = Math.min(
      ads.retry.maxDelaySeconds,
      Math.pow(ads.retry.baseDelaySeconds, Math.min(ads.retry.maxAttempts, retryAttempt)),
    );
    setTimeout(() => RewardedAd.loadAd(adUnitId), retryDelay * 1000);
  });

  RewardedAd.addAdFailedToDisplayEventListener(() => {
    RewardedAd.loadAd(adUnitId);
  });

  RewardedAd.addAdHiddenEventListener(() => {
    RewardedAd.loadAd(adUnitId);
  });
}

/**
 * Initialize AppLovin MAX once using the active product config.
 * Requires a development build — Expo Go cannot load this native module.
 */
export async function initializeMaxAds(
  config: ProductConfig,
): Promise<InitResult> {
  if (initialized) {
    return {
      ok: true,
      configuration: { countryCode: "already-initialized" } as Configuration,
    };
  }
  if (initializing) return initializing;

  initializing = (async () => {
    const ads = resolveAdsRuntime(config);
    runtime = ads;

    if (!ads.sdkKey.trim()) {
      return {
        ok: false,
        reason:
          "Missing ads.sdkKey / EXPO_PUBLIC_APPLOVIN_SDK_KEY. Ads stay disabled until set.",
      };
    }

    try {
      AppLovinMAX.setTermsAndPrivacyPolicyFlowEnabled(true);
      AppLovinMAX.setPrivacyPolicyUrl(ads.privacyPolicyUrl);
      AppLovinMAX.setTermsOfServiceUrl(ads.termsOfServiceUrl);

      const configuration = await AppLovinMAX.initialize(ads.sdkKey);

      if (ads.features.interstitialEnabled && ads.interstitialAdUnitId) {
        attachInterstitialListeners(ads);
        InterstitialAd.loadAd(ads.interstitialAdUnitId);
      }
      if (ads.features.rewardedEnabled && ads.rewardedAdUnitId) {
        attachRewardedListeners(ads);
        RewardedAd.loadAd(ads.rewardedAdUnitId);
      }

      initialized = true;
      return { ok: true, configuration };
    } catch (error) {
      return {
        ok: false,
        reason: error instanceof Error ? error.message : String(error),
      };
    } finally {
      initializing = null;
    }
  })();

  return initializing;
}

export async function showInterstitial(placement?: string) {
  const ads = runtime;
  if (!initialized || !ads?.features.interstitialEnabled) return false;
  const adUnitId = ads.interstitialAdUnitId;
  if (!adUnitId) return false;
  const ready = await InterstitialAd.isAdReady(adUnitId);
  if (!ready) {
    InterstitialAd.loadAd(adUnitId);
    return false;
  }
  InterstitialAd.showAd(
    adUnitId,
    placement ?? ads.placements.interstitialOnSessionComplete,
  );
  return true;
}

export async function showRewarded(placement?: string): Promise<boolean> {
  const ads = runtime;
  if (!initialized || !ads?.features.rewardedEnabled) return false;
  const adUnitId = ads.rewardedAdUnitId;
  if (!adUnitId) return false;

  const ready = await RewardedAd.isAdReady(adUnitId);
  if (!ready) {
    RewardedAd.loadAd(adUnitId);
    return false;
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: boolean) => {
      if (settled) return;
      settled = true;
      RewardedAd.removeAdReceivedRewardEventListener();
      RewardedAd.removeAdHiddenEventListener();
      RewardedAd.removeAdFailedToDisplayEventListener();
      resolve(value);
    };

    RewardedAd.addAdReceivedRewardEventListener(() => finish(true));
    RewardedAd.addAdHiddenEventListener(() => finish(false));
    RewardedAd.addAdFailedToDisplayEventListener(() => finish(false));
    RewardedAd.showAd(
      adUnitId,
      placement ?? ads.placements.rewardedBonusTip,
    );
  });
}

export function openMediationDebugger() {
  if (!initialized || !runtime?.features.mediationDebuggerEnabled) return;
  AppLovinMAX.showMediationDebugger();
}

export function isMaxInitialized() {
  return initialized;
}
