import { useEffect, useState } from "react";
import { initializeMaxAds, isMaxInitialized } from "@/ads/max";
import { useProductConfig } from "@/config/product-config-context";

type AdsStatus =
  | { state: "idle" }
  | { state: "ready" }
  | { state: "disabled"; reason: string };

export function useMaxAds() {
  const { config, loading: configLoading } = useProductConfig();
  const [status, setStatus] = useState<AdsStatus>(
    isMaxInitialized() ? { state: "ready" } : { state: "idle" },
  );

  useEffect(() => {
    if (configLoading) return;
    let cancelled = false;

    initializeMaxAds(config).then((result) => {
      if (cancelled) return;
      if (result.ok) {
        setStatus({ state: "ready" });
        return;
      }
      setStatus({ state: "disabled", reason: result.reason });
    });

    return () => {
      cancelled = true;
    };
  }, [config, configLoading]);

  return status;
}
