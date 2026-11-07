import { useEffect, useState, useSyncExternalStore } from "react";
import { Platform } from "react-native";

type InstallPrompt = Event & {
  prompt: () => void;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const noop = () => () => {};

function detect() {
  if (Platform.OS !== "web") return "installed";
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return "installed";
  return /iphone|ipad|ipod/i.test(navigator.userAgent) ? "ios" : "manual";
}

/**
 * Cómo se puede instalar la PWA aquí: "prompt" con el diálogo del navegador, "ios" y
 * "manual" solo con instrucciones, "installed" si no hay nada que ofrecer.
 */
export function useInstallPrompt() {
  // El HTML estático no sabe nada del navegador: arranca como si no hubiera qué ofrecer
  const base = useSyncExternalStore(noop, detect, () => "installed");
  const [deferred, setDeferred] = useState<InstallPrompt | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const capture = (event: Event) => {
      event.preventDefault();
      setDeferred(event as InstallPrompt);
    };
    const installed = () => setDone(true);
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  async function install() {
    if (!deferred) return;
    deferred.prompt();
    const { outcome } = await deferred.userChoice;
    if (outcome === "accepted") setDone(true);
    setDeferred(null);
  }

  return { mode: done ? "installed" : deferred ? "prompt" : base, install };
}
