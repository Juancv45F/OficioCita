import { useSignIn } from "@clerk/expo";
import { useState } from "react";
import { View } from "react-native";
import {
  Action,
  AuthShell,
  Field,
  PasswordField,
  OtpCodeField,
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
  const requiresSecondFactor =
    signIn?.status === "needs_second_factor" ||
    signIn?.status === "needs_client_trust";
  const flowFactor = requiresSecondFactor
    ? signIn?.supportedSecondFactors?.some((f) => f.strategy === "totp")
      ? "totp"
      : signIn?.supportedSecondFactors?.some((f) => f.strategy === "email_code")
        ? "email"
        : null
    : null;
  const activeFactor = factor ?? flowFactor;
  const [emailCodeSent, setEmailCodeSent] = useState(false);

  async function requestEmailCode() {
    if (!signIn) return;
    const result = await signIn.mfa.sendEmailCode();
    if (result.error) throw result.error;
    setEmailCodeSent(true);
  }

  async function sendEmailCode() {
    if (!signIn || busy) return;
    setBusy(true);
    setError("");
    if (!activeFactor) setEmailCodeSent(false);
    try {
      await requestEmailCode();
    } catch (e) {
      setError(authError(e));
    } finally {
      setBusy(false);
    }
  }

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
        setFactor("email");
        await requestEmailCode();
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
        activeFactor === "totp"
          ? await signIn.mfa.verifyTOTP({ code })
          : activeFactor === "backup"
            ? await signIn.mfa.verifyBackupCode({ code })
            : activeFactor === "email"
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
      title={activeFactor ? "Verifica tu acceso" : "Iniciar sesión"}
      subtitle={
        activeFactor === "email"
          ? "Escribe el código que enviamos a tu correo."
          : activeFactor
            ? "Usa tu aplicación de autenticación."
            : "Bienvenido de nuevo a OficioCita."
      }
    >
      <Notice message={error} error />
      {activeFactor ? (
        <>
          {activeFactor === "email" && !emailCodeSent && (
            <Action secondary busy={busy} onPress={sendEmailCode}>
              Enviar código a mi correo
            </Action>
          )}
          {activeFactor === "backup" ? (
            <Field
              label="Código de respaldo"
              value={code}
              onChangeText={setCode}
              autoCapitalize="characters"
              autoCorrect={false}
            />
          ) : (
            <OtpCodeField
              label="Código de verificación"
              value={code}
              onChangeText={setCode}
            />
          )}
          {activeFactor === "totp" && (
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
              setEmailCodeSent(false);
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
        disabled={!signIn || (activeFactor === "email" && !emailCodeSent)}
        onPress={submit}
      >
        {activeFactor ? "Verificar" : "Entrar"}
      </Action>
      {!activeFactor && (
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
