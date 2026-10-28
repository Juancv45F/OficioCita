import { useUser } from "@clerk/expo";
import { Redirect } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { Action, AuthShell, Field, Notice, s } from "@/components/auth-ui";
import { authError } from "@/lib/auth-errors";

export default function SecurityScreen() {
  const { user, isLoaded } = useUser();
  const [secret, setSecret] = useState(""),
    [code, setCode] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  if (isLoaded && !user) return <Redirect href="/(auth)/iniciar-sesion" />;
  async function enroll() {
    if (!user) return;
    setBusy(true);
    setError("");
    try {
      const result = await user.createTOTP();
      if (!result.secret) throw new Error("Missing secret");
      setSecret(result.secret);
    } catch (e) {
      setError(
        authError(
          e,
          "Vuelve a iniciar sesión y reintenta para confirmar tu identidad.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  async function verify() {
    if (!user) return;
    setBusy(true);
    setError("");
    try {
      await user.verifyTOTP({ code });
      await user.reload();
      setSecret("");
      setCode("");
    } catch (e) {
      setError(authError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthShell
      title="Protege tu cuenta"
      subtitle="Añade una aplicación de autenticación como segundo paso de acceso."
    >
      <Notice message={error} error />
      {user?.totpEnabled ? (
        <Notice message="La verificación en dos pasos está activada." />
      ) : secret ? (
        <>
          <Text style={s.description}>
            Añade esta clave en tu aplicación de autenticación y escribe el
            código que genere.
          </Text>
          <Text selectable style={s.notice}>
            {secret}
          </Text>
          <Field
            label="Código de 6 dígitos"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
          />
          <Action busy={busy} onPress={verify}>
            Activar verificación
          </Action>
        </>
      ) : (
        <Action disabled={!user} busy={busy} onPress={enroll}>
          Configurar aplicación de autenticación
        </Action>
      )}
    </AuthShell>
  );
}
