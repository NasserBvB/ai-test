import { StyleSheet, View, type ViewProps } from "react-native";
import { useTheme } from "@/theme/use-theme";

export function Screen({ style, ...rest }: ViewProps) {
  const theme = useTheme();
  return (
    <View
      {...rest}
      style={[
        styles.root,
        {
          backgroundColor: theme.colors.background,
          paddingHorizontal: theme.spacing.lg,
          paddingTop: 72,
          gap: theme.spacing.md,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
