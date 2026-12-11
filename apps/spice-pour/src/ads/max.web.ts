type InitResult =
  | { ok: true; configuration: { countryCode: string } }
  | { ok: false; reason: string };

const WEB_REASON =
  "Ads run in the iOS and Android apps. This web build has no ad SDK.";

export async function initializeMaxAds(): Promise<InitResult> {
  return { ok: false, reason: WEB_REASON };
}

export async function showInterstitial(): Promise<boolean> {
  return false;
}

export async function showRewarded(): Promise<boolean> {
  return false;
}

export function openMediationDebugger() {}

export function isMaxInitialized() {
  return false;
}
