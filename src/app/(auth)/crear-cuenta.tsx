import { useSignUp } from "@clerk/expo";
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import {
  Action,
  AuthShell,
  Field,
  LegalAcceptance,
  PasswordField,
  NavLink,
  Notice,
  s,
} from "@/components/auth-ui";
import { GoogleAuth } from "@/components/google-auth";
import { signUpSchema } from "@/lib/auth-schema";
import { authError } from "@/lib/auth-errors";
export default function SignUp() {
  const { signUp, fetchStatus } = useSignUp();
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "cliente" as "cliente" | "prestador",
  });
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function change(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }
  async function submit() {
    if (!signUp || busy || fetchStatus === "fetching") return;
    const parsed = signUpSchema.safeParse({ ...form, legalAccepted });
    if (!parsed.success) {
      setErrors(
        Object.fromEntries(
          [...parsed.error.issues].reverse().map((i) => [i.path[0], i.message]),
        ),
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      const [firstName, ...last] = form.fullName.trim().split(/\s+/);
      const created = await signUp.password({
        emailAddress: form.email.trim(),
        password: form.password,
        firstName,
        lastName: last.join(" "),
        legalAccepted: true,
        unsafeMetadata: { requestedRole: form.role },
      });
      if (created.error) throw created.error;
      const sent = await signUp.verifications.sendEmailCode();
      if (sent.error) throw sent.error;
      router.push("/(auth)/verificar-correo");
    } catch (e) {
      setError(authError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthShell
      title="Crear cuenta"
      subtitle="Únete a OficioCita para gestionar tus citas."
    >
      <Notice message={error} error />
      <Field
        label="Nombre completo *"
        value={form.fullName}
        onChangeText={(v) => change("fullName", v)}
        error={errors.fullName}
        autoComplete="name"
      />
      <Field
        label="Correo electrónico *"
        value={form.email}
        onChangeText={(v) => change("email", v)}
        error={errors.email}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <PasswordField
        label="Contraseña *"
        value={form.password}
        onChangeText={(v) => change("password", v)}
        error={errors.password}
        autoCapitalize="none"
        autoComplete="new-password"
      />
      <Notice message="Usa entre 15 y 72 caracteres. Puedes elegir una frase fácil de recordar." />
      <PasswordField
        label="Confirmar contraseña *"
        value={form.confirmPassword}
        onChangeText={(v) => change("confirmPassword", v)}
        error={errors.confirmPassword}
        autoCapitalize="none"
        autoComplete="new-password"
      />
      <View style={s.row}>
        {(["cliente", "prestador"] as const).map((role) => (
          <View style={{ flex: 1 }} key={role}>
            <Action
              selected={form.role === role}
              secondary={form.role !== role}
              onPress={() => change("role", role)}
            >
              {role === "cliente" ? "Cliente" : "Prestador"}
            </Action>
          </View>
        ))}
      </View>
      {form.role === "prestador" && (
        <Notice message="Después de confirmar tu correo, te llevaremos a verificar tu identidad y experiencia. Ten a mano tu INE, referencias y fotos de tus trabajos." />
      )}
      <LegalAcceptance
        checked={legalAccepted}
        onChange={(checked) => {
          setLegalAccepted(checked);
          setErrors((e) => ({ ...e, legalAccepted: "" }));
        }}
        error={errors.legalAccepted}
      />
      <Action
        onPress={submit}
        busy={busy}
        disabled={!signUp || fetchStatus === "fetching"}
      >
        Crear mi cuenta
      </Action>
      <View nativeID="clerk-captcha" />
      <GoogleAuth role={form.role} disabled={!legalAccepted} />
      {!legalAccepted && (
        <Notice message="Acepta los Términos y el Aviso de Privacidad para registrarte también con Google." />
      )}
      <NavLink href="/(auth)/iniciar-sesion">
        ¿Ya tienes cuenta? Iniciar sesión
      </NavLink>
    </AuthShell>
  );
}
