import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ProductConfigProvider } from "@/config/product-config-context";
import { bundledProductConfig } from "@/config/load-product-config";

export default function RootLayout() {
  return (
    <ProductConfigProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: bundledProductConfig.theme.colors.background,
          },
        }}
      />
    </ProductConfigProvider>
  );
}
