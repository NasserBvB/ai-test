import type { ExpoConfig, ConfigContext } from "expo/config";
import { DEFAULT_SKADNETWORK_IDENTIFIERS } from "@fumitakayamada/expo-applovin-max";
import product from "./config/product.json";

/**
 * Build-time config stays distant: read product JSON + env.
 * Runtime theme/copy/gameplay come from the same JSON (and optional remote URL).
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: product.app.displayName,
  owner: "nassersetti",
  slug: product.app.slug,
  version: product.app.version,
  orientation: product.app.orientation as ExpoConfig["orientation"],
  description: product.brand.storeShortDescription,
  primaryColor: product.theme.colors.accent,
  icon: "./assets/icon.png",
  userInterfaceStyle: "light",
  newArchEnabled: true,
  scheme: product.app.scheme,
  splash: {
    image: "./assets/splash-icon.png",
    resizeMode: "contain",
    backgroundColor: product.theme.colors.background,
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: product.app.bundleIdIos,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: product.theme.colors.background,
    },
    package: product.app.bundleIdAndroid,
    edgeToEdgeEnabled: true,
  },
  web: {
    favicon: "./assets/favicon.png",
    output: "single",
    bundler: "metro",
  },
  plugins: [
    "expo-router",
    "expo-dev-client",
    [
      "expo-build-properties",
      {
        android: {
          kotlinVersion: "2.3.0",
        },
      },
    ],
    [
      "@fumitakayamada/expo-applovin-max",
      {
        networks: product.build.mediationNetworks,
        admobAppIdAndroid:
          process.env.EXPO_PUBLIC_ADMOB_APP_ID_ANDROID ||
          product.build.admobAppIdAndroid,
        admobAppIdIOS:
          process.env.EXPO_PUBLIC_ADMOB_APP_ID_IOS ||
          product.build.admobAppIdIos,
        skAdNetworkItems: DEFAULT_SKADNETWORK_IDENTIFIERS,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    productConfigUrl:
      process.env.EXPO_PUBLIC_PRODUCT_CONFIG_URL || product.remote.configUrl,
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
      process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL ||
      product.legal.privacyPolicyUrl,
    termsOfServiceUrl:
      process.env.EXPO_PUBLIC_TERMS_OF_SERVICE_URL ||
      product.legal.termsOfServiceUrl,
    eas: {
      projectId:
        process.env.EAS_PROJECT_ID ??
        "ba1ef78f-f031-4d69-b5b3-6254a0823031",
    },
  },
});
