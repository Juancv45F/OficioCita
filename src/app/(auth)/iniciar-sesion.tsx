import { useSignIn } from "@clerk/expo";
import { useState } from "react";
import { View } from "react-native";
import {
  Action,
  AuthShell,
  Field,
  PasswordField,
  NavLink,
  Notice,
} from "@/components/auth-ui";
import { GoogleAuth } from "@/components/google-auth";
import { authError } from "@/lib/auth-errors";
import { navigateAfterAuth } from "@/lib/finish-auth";

export default function SignIn() {
  const { signIn, fetchStatus } = useSignIn();
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [code, setCode] = useState("");
  const [factor, setFactor] = useState<"totp" | "backup" | "email" | null>(
      null,
    ),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function advance() {
    if (!signIn) return;
    if (signIn.status === "complete") {
      const r = await signIn.finalize({ navigate: navigateAfterAuth });
      if (r.error) throw r.error;
    } else if (
      signIn.status === "needs_second_factor" ||
      signIn.status === "needs_client_trust"
    ) {
      if (signIn.supportedSecondFactors?.some((f) => f.strategy === "totp"))
        setFactor("totp");
      else if (
        signIn.supportedSecondFactors?.some((f) => f.strategy === "email_code")
      ) {
        const r = await signIn.mfa.sendEmailCode();
        if (r.error) throw r.error;
        setFactor("email");
      } else setError("Completa la verificación de tu cuenta para continuar.");
    } else
      setError(
        "No se pudo completar el acceso. Prueba recuperar tu contraseña.",
      );
  }
  async function submit() {
    if (!signIn || busy) return;
    setBusy(true);
    setError("");
    try {
      const r =
        factor === "totp"
          ? await signIn.mfa.verifyTOTP({ code })
          : factor === "backup"
            ? await signIn.mfa.verifyBackupCode({ code })
            : factor === "email"
              ? await signIn.mfa.verifyEmailCode({ code })
              : await signIn.password({ emailAddress: email.trim(), password });
      if (r.error) throw r.error;
      await advance();
    } catch (e) {
      setError(authError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthShell
      title={factor ? "Verifica tu acceso" : "Iniciar sesión"}
      subtitle={
        factor === "email"
          ? "Escribe el código que enviamos a tu correo."
          : factor
            ? "Usa tu aplicación de autenticación."
            : "Bienvenido de nuevo a OficioCita."
      }
    >
      <Notice message={error} error />
      {factor ? (
        <>
          <Field
            label={
              factor === "backup"
                ? "Código de respaldo"
                : "Código de verificación"
            }
            value={code}
            onChangeText={setCode}
            autoComplete="one-time-code"
            autoCapitalize="none"
          />
          {factor === "totp" && (
            <Action
              secondary
              onPress={() => {
                setFactor("backup");
                setCode("");
              }}
            >
              Usar código de respaldo
            </Action>
          )}
          <Action
            secondary
            onPress={() => {
              signIn?.reset();
              setFactor(null);
              setCode("");
            }}
          >
            Volver al inicio de sesión
          </Action>
        </>
      ) : (
        <>
          <Field
            label="Correo electrónico"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
          />
          <PasswordField
            label="Contraseña"
            value={password}
            onChangeText={setPassword}
            autoComplete="current-password"
            autoCapitalize="none"
            onSubmitEditing={submit}
          />
        </>
      )}
      <Action
        busy={busy || fetchStatus === "fetching"}
        disabled={!signIn}
        onPress={submit}
      >
        {factor ? "Verificar" : "Entrar"}
      </Action>
      {!factor && (
        <>
          <NavLink href="/(auth)/recuperar-contrasena">
            ¿Olvidaste tu contraseña?
          </NavLink>
          <View nativeID="clerk-captcha" />
          <GoogleAuth />
          <NavLink href="/(auth)/crear-cuenta">
            ¿No tienes cuenta? Regístrate
          </NavLink>
        </>
      )}
    </AuthShell>
  );
}
