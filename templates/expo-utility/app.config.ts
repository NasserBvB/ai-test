import type { ExpoConfig, ConfigContext } from "expo/config";
import { DEFAULT_SKADNETWORK_IDENTIFIERS } from "@fumitakayamada/expo-applovin-max";

/**
 * Replace the placeholder values before a store build.
 * AppLovin SDK key: Account → General → Keys
 * Ad unit IDs: MAX → Ad Units
 * AdMob app IDs: only required when "google" is in networks
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "Expo Utility Template",
  slug: "expo-utility",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "light",
  newArchEnabled: true,
  scheme: "expo-utility",
  splash: {
    image: "./assets/splash-icon.png",
    resizeMode: "contain",
    backgroundColor: "#0B1F1A",
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.example.expoutility",
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#0B1F1A",
    },
    package: "com.example.expoutility",
    edgeToEdgeEnabled: true,
  },
  web: {
    favicon: "./assets/favicon.png",
  },
  plugins: [
    "expo-router",
    "expo-dev-client",
    [
      "@fumitakayamada/expo-applovin-max",
      {
        // Opt in only to networks you actually enable in the MAX dashboard.
        networks: ["google", "meta", "unity", "mintegral", "liftoff", "pangle"],
        // Required when "google" is listed. Replace before a production build.
        admobAppIdAndroid: "ca-app-pub-xxxxxxxx~yyyyyyyy",
        admobAppIdIOS: "ca-app-pub-xxxxxxxx~zzzzzzzz",
        skAdNetworkItems: DEFAULT_SKADNETWORK_IDENTIFIERS,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    // Prefer EXPO_PUBLIC_* env vars at runtime; these are fallbacks for local work.
    applovinSdkKey: process.env.EXPO_PUBLIC_APPLOVIN_SDK_KEY ?? "",
    interstitialAdUnitIdAndroid:
      process.env.EXPO_PUBLIC_INTERSTITIAL_AD_UNIT_ID_ANDROID ?? "",
    interstitialAdUnitIdIos:
      process.env.EXPO_PUBLIC_INTERSTITIAL_AD_UNIT_ID_IOS ?? "",
    rewardedAdUnitIdAndroid:
      process.env.EXPO_PUBLIC_REWARDED_AD_UNIT_ID_ANDROID ?? "",
    rewardedAdUnitIdIos:
      process.env.EXPO_PUBLIC_REWARDED_AD_UNIT_ID_IOS ?? "",
    bannerAdUnitIdAndroid:
      process.env.EXPO_PUBLIC_BANNER_AD_UNIT_ID_ANDROID ?? "",
    bannerAdUnitIdIos: process.env.EXPO_PUBLIC_BANNER_AD_UNIT_ID_IOS ?? "",
    privacyPolicyUrl:
      process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL ??
      "https://example.com/privacy",
    termsOfServiceUrl:
      process.env.EXPO_PUBLIC_TERMS_OF_SERVICE_URL ??
      "https://example.com/terms",
    eas: {
      projectId: process.env.EAS_PROJECT_ID,
    },
  },
});
