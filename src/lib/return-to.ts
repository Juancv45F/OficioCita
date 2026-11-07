import { Platform } from "react-native";

const KEY = "oficiocita.returnTo";
let memory: string | null = null;

/** Guarda el destino para volver a él después de iniciar sesión. */
export function rememberReturnTo(path: string) {
  memory = path;
  if (Platform.OS === "web") sessionStorage.setItem(KEY, path);
}

export function takeReturnTo() {
  const stored = Platform.OS === "web" ? sessionStorage.getItem(KEY) : memory;
  memory = null;
  if (Platform.OS === "web") sessionStorage.removeItem(KEY);
  return stored;
}
