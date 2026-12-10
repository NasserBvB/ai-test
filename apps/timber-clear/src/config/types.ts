export type ProductTheme = {
  colors: {
    background: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    warning: string;
    danger: string;
    bannerBackground: string;
  };
  radii: { sm: number; md: number; lg: number };
  spacing: { xs: number; sm: number; md: number; lg: number; xl: number };
  typography: {
    brandSize: number;
    titleSize: number;
    bodySize: number;
    metaSize: number;
    timerSize: number;
  };
};

export type ProductConfig = {
  schemaVersion: number;
  productId: string;
  platform?: "expo" | "unity";
  remote: {
    configUrl: string;
    cacheTtlSeconds: number;
    timeoutMs: number;
    fallbackToBundled: boolean;
  };
  app: {
    displayName: string;
    slug: string;
    version: string;
    bundleIdIos: string;
    bundleIdAndroid: string;
    scheme: string;
    orientation: string;
  };
  brand: {
    name: string;
    tagline: string;
    storeShortDescription: string;
  };
  theme: ProductTheme;
  copy: Record<string, string>;
  features: {
    bannerEnabled: boolean;
    interstitialEnabled: boolean;
    rewardedEnabled: boolean;
    mediationDebuggerEnabled: boolean;
    remoteConfigEnabled: boolean;
  };
  utility: {
    sessionSeconds: number;
    tickMs: number;
    gridSize?: number;
    dailySeedSalt?: string;
    [key: string]: unknown;
  };
  game: {
    startWidth?: number;
    moveRange?: number;
    baseSpeed?: number;
    speedStep?: number;
    perfectTolerance?: number;
    blockStepY?: number;
    cameraOffsetY?: number;
    cameraLerp?: number;
    tubeCount?: number;
    colorCount?: number;
    emptyTubes?: number;
    boardSize?: number;
    pieceChoices?: number;
    shelfSlots?: number;
    objectCount?: number;
    [key: string]: unknown;
  };
  ads: {
    placements: {
      interstitialOnSessionComplete: string;
      interstitialOnGameOver: string;
      rewardedBonusTip: string;
      rewardedContinue: string;
    };
    retry: {
      maxAttempts: number;
      baseDelaySeconds: number;
      maxDelaySeconds: number;
    };
    sdkKey: string;
    interstitialAdUnitIdAndroid: string;
    interstitialAdUnitIdIos: string;
    rewardedAdUnitIdAndroid: string;
    rewardedAdUnitIdIos: string;
    bannerAdUnitIdAndroid: string;
    bannerAdUnitIdIos: string;
  };
  legal: {
    privacyPolicyUrl: string;
    termsOfServiceUrl: string;
  };
  build: {
    admobAppIdAndroid: string;
    admobAppIdIos: string;
    mediationNetworks: string[];
  };
};
