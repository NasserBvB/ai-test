import { useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  openMediationDebugger,
  showInterstitial,
  showRewarded,
} from "@/ads/max";
import { BannerSlot } from "@/components/banner-slot";
import { PrimaryButton } from "@/components/primary-button";
import { Screen } from "@/components/screen";
import { useProductConfig } from "@/config/product-config-context";
import { useMaxAds } from "@/hooks/use-max-ads";
import { useTheme } from "@/theme/use-theme";
import { formatCopy, formatTime } from "@/utils/format";

/**
 * Sample utility screen driven entirely by distant product config.
 * Swap copy, timings, theme, and placements in config/product.json
 * or via remote.configUrl — not in this file.
 */
export function Home() {
  const { config } = useProductConfig();
  const theme = useTheme();
  const ads = useMaxAds();
  const [secondsLeft, setSecondsLeft] = useState(config.utility.sessionSeconds);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [bonusTip, setBonusTip] = useState<string | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    setSecondsLeft(config.utility.sessionSeconds);
  }, [config.utility.sessionSeconds]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((value) => Math.max(0, value - 1));
    }, config.utility.tickMs);
    return () => clearInterval(id);
  }, [running, config.utility.tickMs]);

  useEffect(() => {
    if (secondsLeft > 0 || completedRef.current) return;
    completedRef.current = true;
    setRunning(false);
    setSessions((value) => value + 1);
    void showInterstitial(config.ads.placements.interstitialOnSessionComplete);
  }, [secondsLeft, config.ads.placements.interstitialOnSessionComplete]);

  const adsLabel = useMemo(() => {
    if (ads.state === "ready") return config.copy.adsReady;
    if (ads.state === "disabled") return ads.reason;
    return config.copy.adsInitializing;
  }, [ads, config.copy]);

  const resetSession = () => {
    completedRef.current = false;
    setBonusTip(null);
    setSecondsLeft(config.utility.sessionSeconds);
    setRunning(false);
  };

  const claimBonusTip = async () => {
    const rewarded = await showRewarded(config.ads.placements.rewardedBonusTip);
    setBonusTip(
      rewarded ? config.copy.bonusTipReward : config.copy.bonusTipUnavailable,
    );
  };

  return (
    <Screen>
      <Text
        style={{
          color: theme.colors.text,
          fontSize: theme.typography.brandSize,
          fontWeight: "700",
        }}
      >
        {config.brand.name}
      </Text>
      <Text
        style={{
          color: theme.colors.muted,
          fontSize: theme.typography.bodySize,
          lineHeight: 22,
        }}
      >
        {config.brand.tagline}
      </Text>

      <View
        style={[
          styles.timerCard,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radii.lg,
            paddingVertical: theme.spacing.xl,
            marginTop: theme.spacing.sm,
          },
        ]}
      >
        <Text
          style={{
            color: theme.colors.accent,
            fontSize: theme.typography.timerSize,
            fontVariant: ["tabular-nums"],
            fontWeight: "700",
          }}
        >
          {formatTime(secondsLeft)}
        </Text>
        <Text
          style={{
            marginTop: theme.spacing.sm,
            color: theme.colors.muted,
          }}
        >
          {formatCopy(config.copy.sessionsFinished, { count: sessions })}
        </Text>
      </View>

      <View style={styles.row}>
        <PrimaryButton
          label={running ? config.copy.pause : config.copy.start}
          onPress={() => setRunning((value) => !value)}
        />
        <PrimaryButton
          label={config.copy.reset}
          variant="secondary"
          onPress={resetSession}
        />
      </View>

      {config.features.rewardedEnabled ? (
        <PrimaryButton
          label={config.copy.watchAdForBonus}
          variant="warning"
          onPress={claimBonusTip}
        />
      ) : null}

      {bonusTip ? (
        <Text style={{ color: theme.colors.text, lineHeight: 22 }}>
          {bonusTip}
        </Text>
      ) : null}

      <Text
        style={{
          color: theme.colors.muted,
          fontSize: theme.typography.metaSize,
        }}
      >
        {adsLabel}
      </Text>

      {ads.state === "ready" && config.features.mediationDebuggerEnabled ? (
        <PrimaryButton
          label={config.copy.openDebugger}
          variant="secondary"
          onPress={openMediationDebugger}
        />
      ) : null}

      <BannerSlot ready={ads.state === "ready"} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  timerCard: {
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
});
