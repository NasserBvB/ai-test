import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  bundledProductConfig,
  loadProductConfig,
} from "@/config/load-product-config";
import type { ProductConfig } from "@/config/types";

type ProductConfigState = {
  config: ProductConfig;
  loading: boolean;
  source: "bundled" | "remote-or-cache";
  reload: () => Promise<void>;
};

const ProductConfigContext = createContext<ProductConfigState | null>(null);

export function ProductConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ProductConfig>(bundledProductConfig);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<"bundled" | "remote-or-cache">("bundled");

  const reload = async () => {
    setLoading(true);
    const next = await loadProductConfig();
    setConfig(next);
    setSource(
      next.remote.configUrl && next.features.remoteConfigEnabled
        ? "remote-or-cache"
        : "bundled",
    );
    setLoading(false);
  };

  useEffect(() => {
    void reload();
  }, []);

  const value = useMemo(
    () => ({ config, loading, source, reload }),
    [config, loading, source],
  );

  return (
    <ProductConfigContext.Provider value={value}>
      {children}
    </ProductConfigContext.Provider>
  );
}

export function useProductConfig() {
  const ctx = useContext(ProductConfigContext);
  if (!ctx) {
    throw new Error("useProductConfig must be used within ProductConfigProvider");
  }
  return ctx;
}
