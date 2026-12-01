import { useAuth, useSignUp } from "@clerk/expo";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Action, AuthShell, Field, LegalAcceptance, Notice } from "@/components/auth-ui";
import { authError } from "@/lib/auth-errors";
import { navigateAfterAuth } from "@/lib/finish-auth";

export default function ContinueGoogleSignUp() {
  const { signUp, fetchStatus } = useSignUp();
  const { isLoaded, isSignedIn } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const firstNameValue = firstName || signUp?.firstName || "";
  const lastNameValue = lastName || signUp?.lastName || "";
  const missing = signUp?.missingFields ?? [];
  const needsFirstName = missing.includes("first_name");
  const needsLastName = missing.includes("last_name");
  const needsLegalAcceptance = missing.includes("legal_accepted");
  const needsUsername = missing.includes("username");
  const unsupportedRequirements = missing.filter(
    (field) =>
      !["first_name", "last_name", "legal_accepted", "username"].includes(field),
  );

  if (isLoaded && isSignedIn) return <Redirect href="/continuar-acceso" />;

  async function complete() {
    if (!signUp || busy) return;
    setBusy(true);
    setError("");
    try {
      const updated = await signUp.update({
        ...(needsFirstName ? { firstName: firstNameValue.trim() } : {}),
        ...(needsLastName ? { lastName: lastNameValue.trim() } : {}),
        ...(needsLegalAcceptance ? { legalAccepted } : {}),
        ...(needsUsername ? { username: username.trim() } : {}),
      });
      if (updated.error) throw updated.error;
      if (signUp.status === "complete") {
        const finalized = await signUp.finalize({ navigate: navigateAfterAuth });
        if (finalized.error) throw finalized.error;
      } else if (signUp.status !== "missing_requirements") {
        router.replace("/(auth)/iniciar-sesion");
      } else {
        setError(
          `Aún faltan datos para completar el registro: ${signUp.missingFields.join(", ")}.`,
        );
      }
    } catch (e) {
      setError(authError(e));
    } finally {
      setBusy(false);
    }
  }

  if (!signUp || signUp.status !== "missing_requirements") {
    return (
      <AuthShell title="Continuar con Google">
        <Notice message="No encontramos un registro pendiente de Google. Vuelve a iniciar el acceso." error />
        <Action onPress={() => router.replace("/(auth)/iniciar-sesion")}>
          Ir a iniciar sesión
        </Action>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Completa tu registro"
      subtitle="Google conectó tu cuenta. Completa estos datos para terminar de crear OficioCita."
    >
      <Notice message={error} error />
      {needsFirstName && (
        <Field label="Nombre(s)" value={firstNameValue} onChangeText={setFirstName} autoComplete="given-name" />
      )}
      {needsLastName && (
        <Field label="Apellidos" value={lastNameValue} onChangeText={setLastName} autoComplete="family-name" />
      )}
      {needsUsername && (
        <Field label="Nombre de usuario" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} />
      )}
      {needsLegalAcceptance && (
        <LegalAcceptance checked={legalAccepted} onChange={setLegalAccepted} />
      )}
      {unsupportedRequirements.length > 0 && (
        <Notice
          message={`Clerk solicita un dato adicional que requiere otro paso: ${unsupportedRequirements.join(", ")}.`}
          error
        />
      )}
      <Action
        busy={busy || fetchStatus === "fetching"}
        disabled={
          unsupportedRequirements.length > 0 ||
          (needsFirstName && !firstNameValue.trim()) ||
          (needsLastName && !lastNameValue.trim()) ||
          (needsUsername && !username.trim()) ||
          (needsLegalAcceptance && !legalAccepted)
        }
        onPress={complete}
      >
        Finalizar registro
      </Action>
    </AuthShell>
  );
}
