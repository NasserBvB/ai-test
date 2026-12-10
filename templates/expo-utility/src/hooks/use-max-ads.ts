import { useEffect, useState } from "react";
import { initializeMaxAds, isMaxInitialized } from "@/ads/max";

type AdsStatus =
  | { state: "idle" }
  | { state: "ready" }
  | { state: "disabled"; reason: string };

export function useMaxAds() {
  const [status, setStatus] = useState<AdsStatus>(
    isMaxInitialized() ? { state: "ready" } : { state: "idle" },
  );

  useEffect(() => {
    let cancelled = false;

    initializeMaxAds().then((result) => {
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
  }, []);

  return status;
}
