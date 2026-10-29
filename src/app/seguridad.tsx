import { useReverification, useUser } from "@clerk/expo";
import * as Clipboard from "expo-clipboard";
import { Redirect } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import Svg, { Path } from "react-native-svg";
import {
  Action,
  AuthShell,
  OtpCodeField,
  Notice,
  colors,
  s,
} from "@/components/auth-ui";
import { authError } from "@/lib/auth-errors";

export default function SecurityScreen() {
  const { user, isLoaded } = useUser();
  const createTOTP = useReverification(() => user?.createTOTP());
  const disableTOTP = useReverification(() => user?.disableTOTP());
  const [secret, setSecret] = useState("");
  const [uri, setUri] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [confirmDisable, setConfirmDisable] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (isLoaded && !user) return <Redirect href="/(auth)/iniciar-sesion" />;

  async function enroll() {
    if (!user) return;
    setBusy(true);
    setError("");
    try {
      const result = await createTOTP();
      if (!result?.secret) throw new Error("No se pudo generar la clave de configuración.");
      setSecret(result.secret);
      setUri(result.uri ?? "");
      setCopied(false);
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

  async function copySecret() {
    try {
      await Clipboard.setStringAsync(secret);
      setCopied(true);
    } catch {
      setError("No se pudo copiar la clave. Puedes seleccionarla y copiarla manualmente.");
    }
  }

  async function verify() {
    if (!user || code.length !== 6) return;
    setBusy(true);
    setError("");
    try {
      await user.verifyTOTP({ code });
      await user.reload();
      setSecret("");
      setUri("");
      setCode("");
      setCopied(false);
    } catch (e) {
      setError(authError(e));
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    if (!user) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await disableTOTP();
      await user.reload();
      setConfirmDisable(false);
      setMessage("La verificación en dos pasos se desactivó.");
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
      <Notice message={message} />
      {user?.totpEnabled ? (
        <>
          <Notice message="La verificación en dos pasos está activada." />
          {confirmDisable ? (
            <>
              <Notice message="Al desactivarla, el inicio de sesión dejará de pedir códigos de tu aplicación autenticadora." error />
              <Action busy={busy} onPress={disable}>
                Confirmar desactivación
              </Action>
              <Action secondary disabled={busy} onPress={() => setConfirmDisable(false)}>
                Mantener activada
              </Action>
            </>
          ) : (
            <Action secondary onPress={() => setConfirmDisable(true)}>
              Desactivar verificación en dos pasos
            </Action>
          )}
        </>
      ) : secret ? (
        <>
          <Text style={s.description}>
            Escanea este QR desde Google Authenticator, Microsoft Authenticator,
            Authy u otra aplicación compatible. También puedes copiar la clave e
            introducirla manualmente en la aplicación.
          </Text>
          {!!uri && (
            <View style={{ alignItems: "center", paddingVertical: 8 }}>
              <QRCode value={uri} size={192} color={colors.ink} backgroundColor="white" />
            </View>
          )}
          <View style={{ gap: 10 }}>
            <Text style={s.label}>Clave de configuración</Text>
            <Text selectable style={s.notice}>
              {secret}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Copiar clave de configuración"
              onPress={copySecret}
              style={({ pressed }) => [
                s.copyButton,
                pressed && { opacity: 0.75 },
              ]}
            >
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.brand} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden={true}>
                <Path d="M8 8V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-3" />
                <Path d="M5 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z" />
              </Svg>
              <Text style={s.copyButtonText}>
                {copied ? "Clave copiada" : "Copiar clave"}
              </Text>
            </Pressable>
          </View>
          <Notice message={copied ? "Clave copiada al portapapeles." : ""} />
          <OtpCodeField
            label="Código de 6 dígitos generado por tu aplicación"
            value={code}
            onChangeText={setCode}
          />
          <Action busy={busy} disabled={code.length !== 6} onPress={verify}>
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
