import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { showInterstitial, showRewarded } from "@/ads/max";
import { BannerSlot } from "@/components/banner-slot";
import { PrimaryButton } from "@/components/primary-button";
import { Screen } from "@/components/screen";
import { useProductConfig } from "@/config/product-config-context";
import { useMaxAds } from "@/hooks/use-max-ads";
import { useTheme } from "@/theme/use-theme";

type Item = { id: string; label: string; shelf: number };
type Slot = { id: number; accepts: number; itemId: string | null };

const LABELS = ["Mug", "Book", "Plant", "Frame", "Lamp", "Bowl", "Clock", "Jar", "Candle", "Box", "Cup", "Vase"];

function makeRoom(count: number) {
  const items: Item[] = LABELS.slice(0, count).map((label, i) => ({
    id: `item-${i}`,
    label,
    shelf: i % 3,
  }));
  const slots: Slot[] = items.map((item, i) => ({
    id: i,
    accepts: item.shelf,
    itemId: null,
  }));
  // shuffle tray
  const tray = [...items].sort(() => Math.random() - 0.5);
  return { items, slots, trayIds: tray.map((t) => t.id) };
}

/** Original shelf tidy puzzle — not Tidy Room rooms, icons, or branding. */
export function Home() {
  const { config } = useProductConfig();
  const theme = useTheme();
  const ads = useMaxAds();
  const count = Number(config.game?.objectCount ?? 12);
  const [room, setRoom] = useState(() => makeRoom(count));
  const [selected, setSelected] = useState<string | null>(null);
  const [roomNumber, setRoomNumber] = useState(1);

  const itemById = useMemo(
    () => Object.fromEntries(room.items.map((i) => [i.id, i])),
    [room.items],
  );

  const complete = room.slots.every((s) => s.itemId !== null);

  const placeOnSlot = (slotId: number) => {
    if (!selected) return;
    const item = itemById[selected];
    const slot = room.slots.find((s) => s.id === slotId);
    if (!item || !slot || slot.itemId) return;
    if (slot.accepts !== item.shelf) return;
    setRoom((prev) => ({
      ...prev,
      slots: prev.slots.map((s) =>
        s.id === slotId ? { ...s, itemId: selected } : s,
      ),
      trayIds: prev.trayIds.filter((id) => id !== selected),
    }));
    setSelected(null);
  };

  const nextRoom = async () => {
    await showInterstitial(config.ads.placements.interstitialOnSessionComplete);
    setRoomNumber((n) => n + 1);
    setRoom(makeRoom(count));
    setSelected(null);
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
      <Text style={{ color: theme.colors.accent }}>Room {roomNumber}</Text>

      {[0, 1, 2].map((shelf) => (
        <View key={shelf} style={[styles.shelf, { backgroundColor: theme.colors.surface }]}>
          <Text style={{ color: theme.colors.muted, marginBottom: 8 }}>Shelf {shelf + 1}</Text>
          <View style={styles.slots}>
            {room.slots
              .filter((s) => s.accepts === shelf)
              .map((slot) => (
                <Pressable
                  key={slot.id}
                  onPress={() => placeOnSlot(slot.id)}
                  style={[
                    styles.slot,
                    {
                      borderColor: theme.colors.muted,
                      backgroundColor: slot.itemId ? theme.colors.accent : "transparent",
                    },
                  ]}
                >
                  <Text style={{ color: theme.colors.background, fontSize: 11 }}>
                    {slot.itemId ? itemById[slot.itemId]?.label : "+"}
                  </Text>
                </Pressable>
              ))}
          </View>
        </View>
      ))}

      <Text style={{ color: theme.colors.muted }}>Tray</Text>
      <View style={styles.tray}>
        {room.trayIds.map((id) => (
          <Pressable
            key={id}
            onPress={() => setSelected(id)}
            style={[
              styles.item,
              {
                borderColor: selected === id ? theme.colors.accent : theme.colors.muted,
                backgroundColor: theme.colors.surface,
              },
            ]}
          >
            <Text style={{ color: theme.colors.text }}>{itemById[id]?.label}</Text>
          </Pressable>
        ))}
      </View>

      {complete ? (
        <PrimaryButton label="Next room" onPress={() => void nextRoom()} />
      ) : (
        <PrimaryButton label={config.copy.watchAdForBonus} variant="warning" onPress={() => void hint()} />
      )}
      <BannerSlot ready={ads.state === "ready"} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  shelf: { borderRadius: 14, padding: 12, gap: 4 },
  slots: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  slot: {
    width: 64,
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  tray: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  item: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 2,
    borderRadius: 10,
  },
});
