import { Pressable, StyleSheet, Text, type PressableProps } from "react-native";
import { useTheme } from "@/theme/use-theme";

type Props = PressableProps & {
  label: string;
  variant?: "primary" | "secondary" | "warning";
};

export function PrimaryButton({
  label,
  variant = "primary",
  style,
  ...rest
}: Props) {
  const theme = useTheme();
  const backgroundColor =
    variant === "primary"
      ? theme.colors.accent
      : variant === "warning"
        ? theme.colors.surface
        : "transparent";
  const color =
    variant === "primary" ? theme.colors.background : theme.colors.text;
  const borderColor =
    variant === "secondary" ? theme.colors.muted : "transparent";

  return (
    <Pressable
      {...rest}
      style={(state) => [
        styles.base,
        {
          backgroundColor,
          borderColor,
          borderWidth: variant === "secondary" ? 1 : 0,
          borderRadius: theme.radii.md,
          opacity: state.pressed ? 0.85 : 1,
          paddingVertical: theme.spacing.md,
        },
        typeof style === "function" ? style(state) : style,
      ]}
    >
      <Text
        style={{
          color: variant === "warning" ? theme.colors.warning : color,
          fontWeight: "700",
          fontSize: theme.typography.bodySize,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    flex: 1,
  },
});
