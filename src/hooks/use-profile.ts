import { useAuth } from "@clerk/expo";
import { useCallback, useEffect, useState } from "react";
import { type Profile, useApi } from "@/lib/api";
type Result = { userId: string; profile: Profile | null; error: string };
export function useProfile() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const api = useApi();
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
    setResult(await fetchProfile());
  }, [fetchProfile]);
  const current = result?.userId === userId ? result : null;
  return {
    profile: current?.profile ?? null,
    error: current?.error ?? "",
    loading: !isLoaded || (!!isSignedIn && !current),
    isSignedIn,
    refresh,
    api,
  };
}
