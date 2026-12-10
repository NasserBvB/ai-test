import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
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

type Tube = { id: number; colors: string[] };

const SPICE_COLORS = ["#C45C26", "#E8C547", "#7A3E1D", "#D94F3D"];

function makeLevel(tubeCount: number, colorCount: number, emptyTubes: number): Tube[] {
  const colors = SPICE_COLORS.slice(0, colorCount);
  const filled: string[][] = colors.map((c) => [c, c, c, c]);
  // simple shuffle of pour units into tubes
  const pool = filled.flat();
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const tubes: Tube[] = [];
  let idx = 0;
  const playable = tubeCount - emptyTubes;
  for (let t = 0; t < playable; t += 1) {
    tubes.push({ id: t, colors: pool.slice(idx, idx + 4) });
    idx += 4;
  }
  for (let t = playable; t < tubeCount; t += 1) {
    tubes.push({ id: t, colors: [] });
  }
  return tubes;
}

function canPour(from: Tube, to: Tube) {
  if (!from.colors.length) return false;
  if (to.colors.length >= 4) return false;
  if (!to.colors.length) return true;
  return to.colors[to.colors.length - 1] === from.colors[from.colors.length - 1];
}

/**
 * Original spice-themed tube sort. Art/name/levels are ours — not a clone of any charting title.
 */
export function Home() {
  const { config } = useProductConfig();
  const theme = useTheme();
  const ads = useMaxAds();
  const tubeCount = Number(config.game?.tubeCount ?? 5);
  const colorCount = Number(config.game?.colorCount ?? 4);
  const emptyTubes = Number(config.game?.emptyTubes ?? 2);
  const [tubes, setTubes] = useState(() => makeLevel(tubeCount, colorCount, emptyTubes));
  const [selected, setSelected] = useState<number | null>(null);
  const [level, setLevel] = useState(1);

  const won = useMemo(
    () =>
      tubes.every(
        (tube) =>
          tube.colors.length === 0 ||
          (tube.colors.length === 4 && tube.colors.every((c) => c === tube.colors[0])),
      ),
    [tubes],
  );

  const onTube = async (id: number) => {
    if (selected === null) {
      if (tubes[id].colors.length) setSelected(id);
      return;
    }
    if (selected === id) {
      setSelected(null);
      return;
    }
    const next = tubes.map((t) => ({ ...t, colors: [...t.colors] }));
    const from = next[selected];
    const to = next[id];
    if (!canPour(from, to)) {
      setSelected(id);
      return;
    }
    const color = from.colors[from.colors.length - 1];
    while (
      from.colors.length &&
      from.colors[from.colors.length - 1] === color &&
      to.colors.length < 4
    ) {
      to.colors.push(from.colors.pop() as string);
    }
    setTubes(next);
    setSelected(null);
  };

  const completeLevel = async () => {
    await showInterstitial(config.ads.placements.interstitialOnSessionComplete);
    setLevel((n) => n + 1);
    setTubes(makeLevel(tubeCount, colorCount, emptyTubes));
  };

  const hint = async () => {
    await showRewarded(config.ads.placements.rewardedBonusTip);
  };

  return (
    <Screen>
      <Text style={{ color: theme.colors.text, fontSize: theme.typography.brandSize, fontWeight: "700" }}>
        {config.brand.name}
      </Text>
      <Text style={{ color: theme.colors.muted }}>{config.brand.tagline}</Text>
      <Text style={{ color: theme.colors.accent }}>Level {level}</Text>

      <View style={styles.row}>
        {tubes.map((tube) => (
          <Pressable
            key={tube.id}
            onPress={() => void onTube(tube.id)}
            style={[
              styles.tube,
              {
                borderColor: selected === tube.id ? theme.colors.accent : theme.colors.muted,
                backgroundColor: theme.colors.surface,
              },
            ]}
          >
            <View style={styles.fill}>
              {tube.colors.map((c, i) => (
                <View key={`${tube.id}-${i}`} style={[styles.segment, { backgroundColor: c }]} />
              ))}
            </View>
          </Pressable>
        ))}
      </View>

      {won ? (
        <PrimaryButton label="Next level" onPress={() => void completeLevel()} />
      ) : (
        <View style={styles.actions}>
          <PrimaryButton
            label={config.copy.reset}
            variant="secondary"
            onPress={() => setTubes(makeLevel(tubeCount, colorCount, emptyTubes))}
          />
          <PrimaryButton label={config.copy.watchAdForBonus} variant="warning" onPress={() => void hint()} />
        </View>
      )}

      {ads.state === "ready" && config.features.mediationDebuggerEnabled ? (
        <PrimaryButton label={config.copy.openDebugger} variant="secondary" onPress={openMediationDebugger} />
      ) : null}
      <BannerSlot ready={ads.state === "ready"} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center" },
  tube: {
    width: 52,
    height: 180,
    borderWidth: 2,
    borderRadius: 12,
    padding: 4,
    justifyContent: "flex-end",
  },
  fill: { gap: 2, justifyContent: "flex-end" },
  segment: { height: 36, borderRadius: 6 },
  actions: { flexDirection: "row", gap: 12 },
});
