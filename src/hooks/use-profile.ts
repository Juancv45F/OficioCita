import { useAuth, useClerk } from "@clerk/expo";
import { useCallback, useEffect, useState } from "react";
import { type Profile, useApi } from "@/lib/api";
type Result = { userId: string; profile: Profile | null; error: string };
export function useProfile() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const api = useApi();
  // Sin red clerk-js no carga: isLoaded nunca llega y la pantalla quedaría cargando
  const authFailed = useClerk().status === "error";
  const [result, setResult] = useState<Result | null>(null);
  const fetchProfile = useCallback(async (): Promise<Result> => {
    if (!userId) return { userId: "", profile: null, error: "" };
    try {
      return { userId, profile: await api<Profile>("/me"), error: "" };
    } catch (e) {
      return {
        userId,
        profile: null,
        error: e instanceof Error ? e.message : "No se pudo cargar tu perfil.",
      };
    }
  }, [api, userId]);
  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let active = true;
    void fetchProfile().then((value) => {
      if (active) setResult(value);
    });
    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn, fetchProfile]);
  const refresh = useCallback(async () => {
    // Clerk no reintenta su carga: solo recargar la página la vuelve a intentar
    if (authFailed) return globalThis.location?.reload();
    setResult(await fetchProfile());
  }, [authFailed, fetchProfile]);
  const current = result?.userId === userId ? result : null;
  return {
    profile: current?.profile ?? null,
    error: authFailed
      ? "No se pudo conectar con OficioCita. Comprueba tu conexión e intenta de nuevo."
      : (current?.error ?? ""),
    loading: !authFailed && (!isLoaded || (!!isSignedIn && !current)),
    isSignedIn,
    refresh,
    api,
  };
}
