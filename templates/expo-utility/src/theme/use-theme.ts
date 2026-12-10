import { useMemo } from "react";
import { useProductConfig } from "@/config/product-config-context";
import { createTheme } from "@/theme";

export function useTheme() {
  const { config } = useProductConfig();
  return useMemo(() => createTheme(config.theme), [config.theme]);
}
