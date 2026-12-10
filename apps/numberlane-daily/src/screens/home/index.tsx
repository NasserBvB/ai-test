import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { showInterstitial, showRewarded } from "@/ads/max";
import { PrimaryButton } from "@/components/primary-button";
import { Screen } from "@/components/screen";
import { useProductConfig } from "@/config/product-config-context";
import { useMaxAds } from "@/hooks/use-max-ads";
import { useTheme } from "@/theme/use-theme";

function dayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function mulberry32(seed: number) {
  return function next() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildGrid(size: number, salt: string, day: string) {
  let seed = 0;
  const raw = `${salt}:${day}`;
  for (let i = 0; i < raw.length; i += 1) seed = (seed * 33 + raw.charCodeAt(i)) >>> 0;
  const rand = mulberry32(seed || 1);
  const target = 10 + Math.floor(rand() * 20);
  const grid = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => 1 + Math.floor(rand() * 9)),
  );
  return { grid, target };
}

/**
 * Original daily number habit. Not Wordle, Connections, or any NYT product.
 */
export function Home() {
  const { config } = useProductConfig();
  const theme = useTheme();
  const ads = useMaxAds();
  const size = Number((config.utility as { gridSize?: number }).gridSize ?? 4);
  const salt = String((config.utility as { dailySeedSalt?: string }).dailySeedSalt ?? "numberlane-v1");
  const today = dayKey();
  const puzzle = useMemo(() => buildGrid(size, salt, today), [size, salt, today]);
  const [selected, setSelected] = useState<[number, number][]>([]);
  const [solved, setSolved] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const sum = selected.reduce((acc, [r, c]) => acc + puzzle.grid[r][c], 0);

  const toggle = (r: number, c: number) => {
    if (solved) return;
    setSelected((prev) => {
      const exists = prev.find(([rr, cc]) => rr === r && cc === c);
      if (exists) return prev.filter(([rr, cc]) => !(rr === r && cc === c));
      return [...prev, [r, c]];
    });
  };

  const submit = async () => {
    if (sum === puzzle.target && selected.length >= 2) {
      setSolved(true);
      setMessage("Lane cleared for today.");
      await showInterstitial(config.ads.placements.interstitialOnSessionComplete);
      return;
    }
    setMessage("Not quite. Adjust the lane.");
  };

  const hint = async () => {
    const ok = await showRewarded(config.ads.placements.rewardedBonusTip);
    if (ok) setMessage(config.copy.bonusTipReward);
  };

  return (
    <Screen>
      <Text style={{ color: theme.colors.text, fontSize: theme.typography.brandSize, fontWeight: "700" }}>
        {config.brand.name}
      </Text>
      <Text style={{ color: theme.colors.muted }}>{config.brand.tagline}</Text>
      <Text style={{ color: theme.colors.accent }}>
        {today} · make {puzzle.target}
      </Text>
      <Text style={{ color: theme.colors.muted }}>
        Select numbers that sum to the target. Original daily rules — not affiliated with Wordle or NYT.
      </Text>

      <View style={styles.grid}>
        {puzzle.grid.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((value, c) => {
              const on = selected.some(([rr, cc]) => rr === r && cc === c);
              return (
                <Pressable
                  key={`${r}-${c}`}
                  onPress={() => toggle(r, c)}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: on ? theme.colors.accent : theme.colors.surface,
                      borderColor: theme.colors.muted,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: on ? theme.colors.background : theme.colors.text,
                      fontWeight: "700",
                      fontSize: 20,
                    }}
                  >
                    {value}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <Text style={{ color: theme.colors.text }}>Sum {sum}</Text>
      {message ? <Text style={{ color: theme.colors.warning }}>{message}</Text> : null}

      {!solved ? (
        <View style={styles.actions}>
          <PrimaryButton label="Check lane" onPress={() => void submit()} />
          <PrimaryButton
            label={config.copy.watchAdForBonus}
            variant="warning"
            onPress={() => void hint()}
          />
        </View>
      ) : (
        <Text style={{ color: theme.colors.accent }}>Come back tomorrow for a new lane.</Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { gap: 8, alignSelf: "center" },
  row: { flexDirection: "row", gap: 8 },
  cell: {
    width: 64,
    height: 64,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  actions: { flexDirection: "row", gap: 12 },
});
