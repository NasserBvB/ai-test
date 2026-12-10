import { useEffect, useMemo, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { AdFormat, AdView } from "react-native-applovin-max";
import { openMediationDebugger, showInterstitial, showRewarded } from "@/ads/max";
import { adsConfig } from "@/constants/ads";
import { useMaxAds } from "@/hooks/use-max-ads";
import { colors } from "@/theme";

const SESSION_SECONDS = 25 * 60;

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

/**
 * Sample utility screen: a focus timer.
 * Replace this body when you start a real product — keep the ad placement pattern.
 */
export function Home() {
  const ads = useMaxAds();
  const [secondsLeft, setSecondsLeft] = useState(SESSION_SECONDS);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [bonusTip, setBonusTip] = useState<string | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (secondsLeft > 0 || completedRef.current) return;
    completedRef.current = true;
    setRunning(false);
    setSessions((value) => value + 1);
    // Natural break: session finished → interstitial.
    void showInterstitial("focus_session_complete");
  }, [secondsLeft]);

  const adsLabel = useMemo(() => {
    if (ads.state === "ready") return "AppLovin MAX ready";
    if (ads.state === "disabled") return ads.reason;
    return "Initializing ads…";
  }, [ads]);

  const resetSession = () => {
    completedRef.current = false;
    setBonusTip(null);
    setSecondsLeft(SESSION_SECONDS);
    setRunning(false);
  };

  const claimBonusTip = async () => {
    // Opt-in only: user taps for a rewarded ad.
    const rewarded = await showRewarded("focus_bonus_tip");
    if (rewarded) {
      setBonusTip("Ship one narrow job for one buyer. Ads pay after retention.");
      return;
    }
    setBonusTip("Rewarded ad was not ready. Try again after the next load.");
  };

  return (
    <View style={styles.root}>
      <Text style={styles.brand}>Focus Utility</Text>
      <Text style={styles.subtitle}>
        Template utility with AppLovin MAX already wired.
      </Text>

      <View style={styles.timerCard}>
        <Text style={styles.timer}>{formatTime(secondsLeft)}</Text>
        <Text style={styles.meta}>{sessions} sessions finished</Text>
      </View>

      <View style={styles.row}>
        <Pressable
          style={styles.primary}
          onPress={() => setRunning((value) => !value)}
        >
          <Text style={styles.primaryLabel}>{running ? "Pause" : "Start"}</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={resetSession}>
          <Text style={styles.secondaryLabel}>Reset</Text>
        </Pressable>
      </View>

      <Pressable style={styles.reward} onPress={claimBonusTip}>
        <Text style={styles.rewardLabel}>Watch ad for a bonus tip</Text>
      </Pressable>

      {bonusTip ? <Text style={styles.tip}>{bonusTip}</Text> : null}

      <Text style={styles.status}>{adsLabel}</Text>

      {ads.state === "ready" ? (
        <Pressable onPress={openMediationDebugger}>
          <Text style={styles.debug}>Open mediation debugger</Text>
        </Pressable>
      ) : null}

      {ads.state === "ready" && adsConfig.bannerAdUnitId ? (
        <AdView
          adUnitId={adsConfig.bannerAdUnitId}
          adFormat={AdFormat.BANNER}
          style={styles.banner}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingTop: 72,
    gap: 16,
  },
  brand: {
    color: colors.text,
    fontSize: 34,
    fontWeight: "700",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 22,
  },
  timerCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingVertical: 36,
    alignItems: "center",
    marginTop: 12,
  },
  timer: {
    color: colors.accent,
    fontSize: 56,
    fontVariant: ["tabular-nums"],
    fontWeight: "700",
  },
  meta: {
    marginTop: 8,
    color: colors.muted,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  primary: {
    flex: 1,
    backgroundColor: colors.accent,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  primaryLabel: {
    color: colors.background,
    fontWeight: "700",
    fontSize: 16,
  },
  secondary: {
    flex: 1,
    borderColor: colors.muted,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  secondaryLabel: {
    color: colors.text,
    fontWeight: "600",
  },
  reward: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  rewardLabel: {
    color: colors.warning,
    fontWeight: "600",
  },
  tip: {
    color: colors.text,
    lineHeight: 22,
  },
  status: {
    color: colors.muted,
    fontSize: 13,
  },
  debug: {
    color: colors.accent,
    textDecorationLine: "underline",
  },
  banner: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 24,
    backgroundColor: "#000000",
    width: "100%",
    height: "auto",
  },
});
