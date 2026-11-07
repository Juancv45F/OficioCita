import { useSignIn } from "@clerk/expo";
import { useState } from "react";
import {
  Action,
  AuthShell,
  Field,
  NavLink,
  Notice,
} from "@/components/auth-ui";
import { authError } from "@/lib/auth-errors";
import { passwordSchema } from "@/lib/auth-schema";
import { navigateAfterAuth } from "@/lib/finish-auth";
export default function ResetPassword() {
  const { signIn, fetchStatus } = useSignIn();
  const [email, setEmail] = useState(""),
    [code, setCode] = useState(""),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [step, setStep] = useState(0),
    [error, setError] = useState("");
  async function submit() {
    if (!signIn) return;
    setError("");
    try {
      if (step === 0) {
        const r = await signIn.create({ identifier: email.trim() });
        if (!r.error) await signIn.resetPasswordEmailCode.sendCode();
        setStep(1);
        return;
      }
      if (step === 1) {
        const r = await signIn.resetPasswordEmailCode.verifyCode({ code });
        if (r.error) throw r.error;
        setStep(2);
        return;
      }
      const parsed = passwordSchema.safeParse(password);
      if (!parsed.success) {
        setError(parsed.error.issues[0].message);
        return;
      }
      if (password !== confirm) {
        setError("Las contraseñas no coinciden.");
        return;
      }
      const r = await signIn.resetPasswordEmailCode.submitPassword({
        password,
        signOutOfOtherSessions: true,
      });
      if (r.error) throw r.error;
      if (signIn.status === "complete") {
        const done = await signIn.finalize({ navigate: navigateAfterAuth });
        if (done.error) throw done.error;
      } else setStep(3);
    } catch (e) {
      setError(authError(e));
    }
  }
  return (
    <AuthShell
      title="Recuperar contraseña"
      subtitle={
        step === 1
          ? "Si la cuenta existe, recibirás un código en tu correo."
          : step === 2
            ? "Elige una contraseña de 15 a 72 caracteres."
            : "Recupera el acceso a tu cuenta de OficioCita."
      }
    >
      <Notice message={error} error />
      {step === 0 ? (
        <Field
          label="Correo electrónico"
          value={email}
          onChangeText={setEmail}
          autoComplete="email"
          autoCapitalize="none"
          keyboardType="email-address"
        />
      ) : step === 1 ? (
        <Field
          label="Código de verificación"
          value={code}
          onChangeText={setCode}
          maxLength={6}
          autoComplete="one-time-code"
          keyboardType="number-pad"
        />
      ) : step === 2 ? (
        <>
          <Field
            label="Nueva contraseña"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
          />
          <Field
            label="Confirmar contraseña"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            autoComplete="new-password"
          />
        </>
      ) : (
        <Notice message="Contraseña actualizada. Inicia sesión para completar la verificación de seguridad." />
      )}
      {step < 3 && (
        <Action busy={fetchStatus === "fetching"} onPress={submit}>
          {step === 0
            ? "Enviar código"
            : step === 1
              ? "Verificar código"
              : "Guardar contraseña"}
        </Action>
      )}
      <NavLink href="/(auth)/iniciar-sesion">Volver a iniciar sesión</NavLink>
    </AuthShell>
  );
}
