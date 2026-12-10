import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { showInterstitial, showRewarded } from "@/ads/max";
import { BannerSlot } from "@/components/banner-slot";
import { PrimaryButton } from "@/components/primary-button";
import { Screen } from "@/components/screen";
import { useProductConfig } from "@/config/product-config-context";
import { useMaxAds } from "@/hooks/use-max-ads";
import { useTheme } from "@/theme/use-theme";

type Cell = 0 | 1;
type Piece = { id: string; shape: number[][] };

const PIECES: number[][][] = [
  [[1, 1], [1, 1]],
  [[1, 1, 1]],
  [[1], [1], [1]],
  [[1, 1, 1], [0, 1, 0]],
  [[1, 1], [0, 1], [0, 1]],
];

function emptyBoard(size: number): Cell[][] {
  return Array.from({ length: size }, () => Array.from({ length: size }, () => 0 as Cell));
}

function randomHand(): Piece[] {
  return PIECES.slice(0, 3).map((shape, i) => ({
    id: `${Date.now()}-${i}`,
    shape: PIECES[Math.floor(Math.random() * PIECES.length)],
  }));
}

function canPlace(board: Cell[][], shape: number[][], row: number, col: number) {
  for (let r = 0; r < shape.length; r += 1) {
    for (let c = 0; c < shape[r].length; c += 1) {
      if (!shape[r][c]) continue;
      const rr = row + r;
      const cc = col + c;
      if (rr >= board.length || cc >= board.length || board[rr][cc]) return false;
    }
  }
  return true;
}

function place(board: Cell[][], shape: number[][], row: number, col: number) {
  const next = board.map((line) => [...line]);
  for (let r = 0; r < shape.length; r += 1) {
    for (let c = 0; c < shape[r].length; c += 1) {
      if (shape[r][c]) next[row + r][col + c] = 1;
    }
  }
  return next;
}

function clearLines(board: Cell[][]) {
  const size = board.length;
  const fullRows = board.map((row) => row.every((c) => c === 1));
  const fullCols = Array.from({ length: size }, (_, c) => board.every((row) => row[c] === 1));
  const next = board.map((row) => [...row]);
  let cleared = 0;
  for (let r = 0; r < size; r += 1) {
    if (!fullRows[r]) continue;
    cleared += 1;
    next[r] = Array.from({ length: size }, () => 0 as Cell);
  }
  for (let c = 0; c < size; c += 1) {
    if (!fullCols[c]) continue;
    cleared += 1;
    for (let r = 0; r < size; r += 1) next[r][c] = 0;
  }
  return { board: next, cleared };
}

/** Original timber place-and-clear puzzle — not Block Blast art, levels, or branding. */
export function Home() {
  const { config } = useProductConfig();
  const theme = useTheme();
  const ads = useMaxAds();
  const size = Number(config.game?.boardSize ?? 8);
  const [board, setBoard] = useState(() => emptyBoard(size));
  const [hand, setHand] = useState<Piece[]>(() => randomHand());
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const selectedPiece = hand.find((p) => p.id === selected) ?? null;

  const dead = useMemo(() => {
    if (!hand.length) return false;
    return hand.every((piece) => {
      for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
          if (canPlace(board, piece.shape, r, c)) return false;
        }
      }
      return true;
    });
  }, [board, hand, size]);

  const onCell = async (row: number, col: number) => {
    if (!selectedPiece) return;
    if (!canPlace(board, selectedPiece.shape, row, col)) return;
    let next = place(board, selectedPiece.shape, row, col);
    const cleared = clearLines(next);
    next = cleared.board;
    setBoard(next);
    setScore((s) => s + 10 + cleared.cleared * 25);
    const remaining = hand.filter((p) => p.id !== selectedPiece.id);
    const nextHand = remaining.length ? remaining : randomHand();
    setHand(nextHand);
    setSelected(null);
  };

  const revive = async () => {
    const ok = await showRewarded(config.ads.placements.rewardedBonusTip);
    if (ok) {
      setHand(randomHand());
      setSelected(null);
    }
  };

  const restart = async () => {
    await showInterstitial(config.ads.placements.interstitialOnSessionComplete);
    setBoard(emptyBoard(size));
    setHand(randomHand());
    setScore(0);
    setSelected(null);
  };

  return (
    <Screen>
      <Text style={{ color: theme.colors.text, fontSize: theme.typography.brandSize, fontWeight: "700" }}>
        {config.brand.name}
      </Text>
      <Text style={{ color: theme.colors.muted }}>{config.brand.tagline}</Text>
      <Text style={{ color: theme.colors.accent }}>Score {score}</Text>

      <View style={styles.board}>
        {board.map((row, r) => (
          <View key={r} style={styles.boardRow}>
            {row.map((cell, c) => (
              <Pressable
                key={`${r}-${c}`}
                onPress={() => void onCell(r, c)}
                style={[
                  styles.cell,
                  {
                    backgroundColor: cell ? "#8B5A2B" : theme.colors.surface,
                    borderColor: theme.colors.muted,
                  },
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      <View style={styles.hand}>
        {hand.map((piece) => (
          <Pressable
            key={piece.id}
            onPress={() => setSelected(piece.id)}
            style={[
              styles.piece,
              {
                borderColor: selected === piece.id ? theme.colors.accent : theme.colors.muted,
                backgroundColor: theme.colors.surface,
              },
            ]}
          >
            {piece.shape.map((row, ri) => (
              <View key={ri} style={styles.boardRow}>
                {row.map((v, ci) => (
                  <View
                    key={ci}
                    style={[
                      styles.mini,
                      { backgroundColor: v ? "#C4A484" : "transparent" },
                    ]}
                  />
                ))}
              </View>
            ))}
          </Pressable>
        ))}
      </View>

      {dead ? (
        <View style={styles.actions}>
          <PrimaryButton label={config.copy.watchAdForBonus} variant="warning" onPress={() => void revive()} />
          <PrimaryButton label={config.copy.reset} variant="secondary" onPress={() => void restart()} />
        </View>
      ) : null}

      <BannerSlot ready={ads.state === "ready"} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  board: { gap: 2, alignSelf: "center" },
  boardRow: { flexDirection: "row", gap: 2 },
  cell: { width: 34, height: 34, borderWidth: 1, borderRadius: 4 },
  hand: { flexDirection: "row", gap: 12, justifyContent: "center" },
  piece: { padding: 8, borderWidth: 2, borderRadius: 10 },
  mini: { width: 14, height: 14, margin: 1, borderRadius: 2 },
  actions: { flexDirection: "row", gap: 12 },
});
