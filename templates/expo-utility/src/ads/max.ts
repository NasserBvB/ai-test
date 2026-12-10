import {
  AppLovinMAX,
  InterstitialAd,
  RewardedAd,
  type AdInfo,
  type AdLoadFailedInfo,
  type Configuration,
} from "react-native-applovin-max";
import { adsConfig, hasSdkKey } from "@/constants/ads";

const MAX_EXPONENTIAL_RETRY_COUNT = 6;

type InitResult =
  | { ok: true; configuration: Configuration }
  | { ok: false; reason: string };

let initialized = false;
let initializing: Promise<InitResult> | null = null;

function attachInterstitialListeners(adUnitId: string) {
  let retryAttempt = 0;

  InterstitialAd.addAdLoadedEventListener((_adInfo: AdInfo) => {
    retryAttempt = 0;
  });

  InterstitialAd.addAdLoadFailedEventListener((_error: AdLoadFailedInfo) => {
    retryAttempt += 1;
    if (retryAttempt > MAX_EXPONENTIAL_RETRY_COUNT) return;
    const retryDelay = Math.pow(2, Math.min(MAX_EXPONENTIAL_RETRY_COUNT, retryAttempt));
    setTimeout(() => InterstitialAd.loadAd(adUnitId), retryDelay * 1000);
  });

  InterstitialAd.addAdFailedToDisplayEventListener(() => {
    InterstitialAd.loadAd(adUnitId);
  });

  InterstitialAd.addAdHiddenEventListener(() => {
    InterstitialAd.loadAd(adUnitId);
  });
}

function attachRewardedListeners(adUnitId: string) {
  let retryAttempt = 0;

  RewardedAd.addAdLoadedEventListener((_adInfo: AdInfo) => {
    retryAttempt = 0;
  });

  RewardedAd.addAdLoadFailedEventListener((_error: AdLoadFailedInfo) => {
    retryAttempt += 1;
    if (retryAttempt > MAX_EXPONENTIAL_RETRY_COUNT) return;
    const retryDelay = Math.pow(2, Math.min(MAX_EXPONENTIAL_RETRY_COUNT, retryAttempt));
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
 * Initialize AppLovin MAX once at app start, then preload interstitial + rewarded.
 * Requires a development build — Expo Go cannot load this native module.
 */
export async function initializeMaxAds(): Promise<InitResult> {
  if (initialized) {
    return {
      ok: true,
      configuration: { countryCode: "already-initialized" } as Configuration,
    };
  }
  if (initializing) return initializing;

  initializing = (async () => {
    if (!hasSdkKey) {
      return {
        ok: false,
        reason:
          "Missing EXPO_PUBLIC_APPLOVIN_SDK_KEY. Ads stay disabled until you set it.",
      };
    }

    try {
      AppLovinMAX.setTermsAndPrivacyPolicyFlowEnabled(true);
      AppLovinMAX.setPrivacyPolicyUrl(adsConfig.privacyPolicyUrl);
      AppLovinMAX.setTermsOfServiceUrl(adsConfig.termsOfServiceUrl);

      const configuration = await AppLovinMAX.initialize(adsConfig.sdkKey);

      if (adsConfig.interstitialAdUnitId) {
        attachInterstitialListeners(adsConfig.interstitialAdUnitId);
        InterstitialAd.loadAd(adsConfig.interstitialAdUnitId);
      }
      if (adsConfig.rewardedAdUnitId) {
        attachRewardedListeners(adsConfig.rewardedAdUnitId);
        RewardedAd.loadAd(adsConfig.rewardedAdUnitId);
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

/** Show an interstitial only at a natural break (session end, level complete). */
export async function showInterstitial(placement = "session_complete") {
  const adUnitId = adsConfig.interstitialAdUnitId;
  if (!initialized || !adUnitId) return false;
  const ready = await InterstitialAd.isAdReady(adUnitId);
  if (!ready) {
    InterstitialAd.loadAd(adUnitId);
    return false;
  }
  InterstitialAd.showAd(adUnitId, placement);
  return true;
}

/**
 * Show a rewarded ad only when the user opts in.
 * Resolves true if the reward callback fires.
 */
export function showRewarded(placement = "bonus_tip"): Promise<boolean> {
  const adUnitId = adsConfig.rewardedAdUnitId;
  if (!initialized || !adUnitId) return Promise.resolve(false);

  return new Promise(async (resolve) => {
    let settled = false;
    const finish = (value: boolean) => {
      if (settled) return;
      settled = true;
      RewardedAd.removeAdReceivedRewardEventListener();
      RewardedAd.removeAdHiddenEventListener();
      RewardedAd.removeAdFailedToDisplayEventListener();
      resolve(value);
    };

    const ready = await RewardedAd.isAdReady(adUnitId);
    if (!ready) {
      RewardedAd.loadAd(adUnitId);
      finish(false);
      return;
    }

    RewardedAd.addAdReceivedRewardEventListener(() => finish(true));
    RewardedAd.addAdHiddenEventListener(() => finish(false));
    RewardedAd.addAdFailedToDisplayEventListener(() => finish(false));
    RewardedAd.showAd(adUnitId, placement);
  });
}

export function openMediationDebugger() {
  if (!initialized) return;
  AppLovinMAX.showMediationDebugger();
}

export function isMaxInitialized() {
  return initialized;
}
