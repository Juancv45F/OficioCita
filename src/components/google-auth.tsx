import { useSSO, useSignIn } from "@clerk/expo";
import { router, type Href } from "expo-router";
import { useState } from "react";
import { Platform, View } from "react-native";
import { Action, Notice } from "./auth-ui";
import { authError } from "@/lib/auth-errors";
import { navigateAfterAuth } from "@/lib/finish-auth";
export function GoogleAuth({
  role = "cliente",
  disabled,
}: {
  role?: "cliente" | "prestador";
  disabled?: boolean;
}) {
  const { startSSOFlow } = useSSO();
  const { signIn } = useSignIn();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function start() {
    setBusy(true);
    setError("");
    try {
      if (Platform.OS === "web") {
        if (!signIn) return;
        sessionStorage.setItem("oficiocita.requestedRole", role);
        const r = await signIn.sso({
          strategy: "oauth_google",
          redirectUrl: window.location.origin + "/continuar-acceso",
          redirectCallbackUrl: window.location.origin + "/sso-callback",
        });
        if (r.error) throw r.error;
      } else {
        const r = await startSSOFlow({
          strategy: "oauth_google",
          unsafeMetadata: { requestedRole: role },
        });
        if (r.createdSessionId && r.setActive) {
          await r.setActive({ session: r.createdSessionId, navigate: navigateAfterAuth });
        } else if (r.signUp?.status === "missing_requirements")
          router.push("/continuar-registro" as Href);
        else if (
          r.signIn?.status === "needs_second_factor" ||
          r.signIn?.status === "needs_client_trust"
        )
          router.push("/(auth)/iniciar-sesion");
        else
          setError("Google no pudo completar el acceso. Inténtalo de nuevo.");
      }
    } catch (e) {
      setError(
        authError(e, "No se pudo conectar con Google. Inténtalo de nuevo."),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <View style={{ gap: 12 }}>
      <Notice message={error} error />
      <Action secondary busy={busy} disabled={disabled} onPress={start}>
        Continuar con Google
      </Action>
    </View>
  );
}
