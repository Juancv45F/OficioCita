import { Platform } from "react-native";
import type { useApi } from "./api";

type Api = ReturnType<typeof useApi>;

// shortcut: Web Push solo en la PWA; en nativo haría falta expo-notifications y un build de desarrollo
export const pushSupported =
  Platform.OS === "web" &&
  typeof window !== "undefined" &&
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;

function keyBytes(base64Url: string) {
  const base64 = (base64Url + "=".repeat((4 - (base64Url.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

/** Pide permiso, suscribe el navegador con la clave VAPID del servidor y registra la suscripción. */
export async function enablePush(api: Api) {
  if (!pushSupported) throw new Error("Este navegador no admite notificaciones push.");
  if ((await Notification.requestPermission()) !== "granted")
    throw new Error("Permite las notificaciones de OficioCita en la configuración del navegador.");
  const registration = await navigator.serviceWorker.ready;
  const { publicKey } = await api<{ publicKey: string }>("/api/v1/notificaciones/vapid");
  const subscription =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyBytes(publicKey),
    }));
  await api("/api/v1/notificaciones/suscripcion", {
    method: "POST",
    body: JSON.stringify(subscription.toJSON()),
  });
}

/** Notificación local (sin servidor); si el permiso se niega, no hace nada. */
export async function notifyLocal(title: string, body: string, url = "/mis-citas") {
  if (!pushSupported) return;
  if (Notification.permission === "default") await Notification.requestPermission();
  if (Notification.permission !== "granted") return;
  const registration = await navigator.serviceWorker.ready;
  await registration.showNotification(title, { body, icon: "/images/icon-192.png", data: { url } });
}
