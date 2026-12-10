import type { ProductTheme } from "@/config/types";
import { bundledProductConfig } from "@/config/load-product-config";

export function createTheme(theme: ProductTheme = bundledProductConfig.theme) {
  return {
    colors: theme.colors,
    radii: theme.radii,
    spacing: theme.spacing,
    typography: theme.typography,
  };
}

export type AppTheme = ReturnType<typeof createTheme>;

/** Static fallback for modules that cannot call hooks (ads bootstrap, etc.). */
export const defaultTheme = createTheme();
