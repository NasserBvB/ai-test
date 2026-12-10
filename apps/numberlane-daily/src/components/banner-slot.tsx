import { Platform, StyleSheet } from "react-native";
import { AdFormat, AdView } from "react-native-applovin-max";
import { useProductConfig } from "@/config/product-config-context";
import { resolveAdsRuntime } from "@/constants/ads";
import { useTheme } from "@/theme/use-theme";

export function BannerSlot({ ready }: { ready: boolean }) {
  const { config } = useProductConfig();
  const theme = useTheme();
  const ads = resolveAdsRuntime(config);

  if (!ready || !config.features.bannerEnabled || !ads.bannerAdUnitId) {
    return null;
  }

  return (
    <AdView
      adUnitId={ads.bannerAdUnitId}
      adFormat={AdFormat.BANNER}
      style={[
        styles.banner,
        {
          backgroundColor: theme.colors.bannerBackground,
          bottom: Platform.OS === "ios" ? 36 : theme.spacing.lg,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  banner: {
    position: "absolute",
    left: 0,
    right: 0,
    width: "100%",
    height: "auto",
  },
});
