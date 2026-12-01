import { useSignUp } from "@clerk/expo";
import { useState, useEffect } from "react";
import {
  Action,
  AuthShell,
  Field,
  NavLink,
  Notice,
} from "@/components/auth-ui";
import { authError } from "@/lib/auth-errors";
import { navigateAfterAuth } from "@/lib/finish-auth";
export default function VerifyEmail() {
  const { signUp, fetchStatus } = useSignUp();
  const [code, setCode] = useState(""),
    [error, setError] = useState(""),
    [cooldown, setCooldown] = useState(30);
  useEffect(() => {
    if (!cooldown) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);
  async function verify() {
    if (!signUp) return;
    setError("");
    try {
      const r = await signUp.verifications.verifyEmailCode({ code });
      if (r.error) throw r.error;
      if (signUp.status === "complete") {
        const done = await signUp.finalize({ navigate: navigateAfterAuth });
        if (done.error) throw done.error;
      } else setError("Faltan datos por completar. Regresa al registro.");
    } catch (e) {
      setError(authError(e));
    }
  }
  async function resend() {
    if (!signUp) return;
    setError("");
    try {
      const r = await signUp.verifications.sendEmailCode();
      if (r.error) throw r.error;
      setCooldown(30);
    } catch (e) {
      setError(authError(e));
    }
  }
  return (
    <AuthShell
      title="Verifica tu correo"
      subtitle="Escribe el código de 6 dígitos que enviamos a tu correo electrónico."
    >
      <Notice message={error} error />
      <Field
        label="Código de verificación"
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        maxLength={6}
      />
      <Action
        busy={fetchStatus === "fetching"}
        disabled={!signUp || code.length !== 6}
        onPress={verify}
      >
        Verificar y continuar
      </Action>
      <Action
        secondary
        disabled={cooldown > 0 || fetchStatus === "fetching"}
        onPress={resend}
      >
        {cooldown ? "Reenviar en " + cooldown + " s" : "Reenviar código"}
      </Action>
      <NavLink href="/(auth)/crear-cuenta">Volver al registro</NavLink>
    </AuthShell>
  );
}
