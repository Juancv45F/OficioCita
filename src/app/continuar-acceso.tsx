import { useAuth, useSession } from "@clerk/expo";
import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Platform } from "react-native";
import { Action, AuthShell, NavLink, Notice } from "@/components/auth-ui";
import { useApi } from "@/lib/api";
import { resolvePostAuth } from "@/lib/post-auth";

export default function ContinueAccess() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const { session, isLoaded: sessionLoaded } = useSession();
  const api = useApi();
  const [failure, setFailure] = useState<{ userId: string; message: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const pendingTask = !!session?.currentTask;
  useEffect(() => {
    if (!isLoaded || !sessionLoaded || !isSignedIn || !userId || pendingTask) return;
    let active = true;
    async function continueAccess() {
      try {
        const requestedRole = Platform.OS === "web"
          ? sessionStorage.getItem("oficiocita.requestedRole") : null;
        const destination = await resolvePostAuth(api, requestedRole);
        if (!active) return;
        if (Platform.OS === "web") sessionStorage.removeItem("oficiocita.requestedRole");
        router.replace(destination);
      } catch (error) {
        if (active) setFailure({ userId: userId!, message: error instanceof Error
          ? error.message : "No se pudo cargar tu cuenta. Inténtalo de nuevo." });
      }
    }
    void continueAccess();
    return () => { active = false; };
  }, [api, isLoaded, sessionLoaded, isSignedIn, userId, pendingTask, attempt]);

  if (isLoaded && sessionLoaded && pendingTask) return <Redirect href="/completar-acceso" />;
  if (isLoaded && !isSignedIn) return <Redirect href="/(auth)/iniciar-sesion" />;
  const message = failure?.userId === userId ? failure?.message : "";
  return (
    <AuthShell title="Preparando tu cuenta" subtitle="Estamos comprobando tu perfil para continuar.">
      {message ? <>
        <Notice message={message} error />
        <Action onPress={() => { setFailure(null); setAttempt((value) => value + 1); }}>Reintentar</Action>
        <NavLink href="/perfil">Ir a mi perfil</NavLink>
      </> : <ActivityIndicator accessibilityLabel="Cargando tu cuenta" />}
    </AuthShell>
  );
}
