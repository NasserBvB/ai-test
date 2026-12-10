import { Platform } from "react-native";

const memory = new Map<string, string>();

/**
 * Tiny storage helper. Uses localStorage on web; in-memory elsewhere
 * until you swap in AsyncStorage for production caching.
 */
export const configCache = {
  async get(key: string) {
    if (Platform.OS === "web" && typeof localStorage !== "undefined") {
      return localStorage.getItem(key);
    }
    return memory.get(key) ?? null;
  },
  async set(key: string, value: string) {
    if (Platform.OS === "web" && typeof localStorage !== "undefined") {
      localStorage.setItem(key, value);
      return;
    }
    memory.set(key, value);
  },
};
