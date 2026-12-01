import { useSyncExternalStore } from "react";
import { Platform } from "react-native";

const web = Platform.OS === "web" && typeof window !== "undefined";

function subscribe(onChange: () => void) {
  if (!web) return () => undefined;
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

// shortcut: en nativo se asume conexión (sin expo-network); los datos igual caen al respaldo local si falla la red
export function useOnline() {
  return useSyncExternalStore(subscribe, () => (web ? navigator.onLine : true), () => true);
}
