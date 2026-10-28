import { useClerk, useUser } from "@clerk/expo";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Image, Text } from "react-native";
import { Action, AuthShell, NavLink, Notice, s } from "@/components/auth-ui";
import { useProfile } from "@/hooks/use-profile";
import { uploadPhoto } from "@/lib/uploads";

const statuses: Record<string, string> = {
  pendiente_documentos: "Completa tu solicitud",
  en_revision: "Solicitud en revisión",
  requiere_correcciones: "Necesitamos algunas correcciones",
  verificado: "Prestador verificado",
  rechazado: "Solicitud no aprobada",
  suspendido: "Cuenta de prestador suspendida",
};
export default function ProfileScreen() {
  const { profile, loading, error, isSignedIn, refresh, api } = useProfile();
  const { signOut } = useClerk();
  const { user } = useUser();
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  if (!loading && !isSignedIn)
    return <Redirect href="/(auth)/iniciar-sesion" />;
  async function becomeProvider() {
    setBusy(true);
    setMessage("");
    try {
      await api("/me/become-provider", { method: "POST" });
      await refresh();
      router.push("/registro-prestador");
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "No se pudo actualizar el perfil.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function avatar() {
    setBusy(true);
    setMessage("");
    try {
      const uploaded = await uploadPhoto(api);
      if (uploaded) {
        await api("/me/avatar", {
          method: "POST",
          body: JSON.stringify({ publicId: uploaded.publicId }),
        });
        await refresh();
      }
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "No se pudo cambiar la foto.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthShell
      title="Mi perfil"
      subtitle="Tu cuenta y tus servicios, en un solo lugar."
    >
      {loading && <ActivityIndicator accessibilityLabel="Cargando perfil" />}
      <Notice message={error || message} error />
      {!!error && (
        <Action secondary onPress={refresh}>
          Reintentar
        </Action>
      )}
      {profile && (
        <>
          {(profile.avatarUrl || user?.imageUrl) && (
            <Image
              accessibilityLabel="Tu foto de perfil"
              source={{ uri: profile.avatarUrl || user?.imageUrl }}
              style={{
                width: 88,
                height: 88,
                borderRadius: 44,
                alignSelf: "center",
              }}
            />
          )}
          <Text style={s.title}>
            {[profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
              "Mi cuenta"}
          </Text>
          <Text style={s.description}>{profile.email}</Text>
          <Notice message={"Tipo de cuenta: " + profile.role} />
          <Action secondary busy={busy} onPress={avatar}>
            Cambiar foto
          </Action>
          {profile.provider && (
            <>
              <Notice
                message={
                  statuses[profile.provider.status] || profile.provider.status
                }
              />
              <Notice message={profile.provider.statusReason || ""} />
              {["pendiente_documentos", "requiere_correcciones"].includes(
                profile.provider.status,
              ) && (
                <NavLink href="/registro-prestador">
                  Completar solicitud de prestador
                </NavLink>
              )}
            </>
          )}
          {profile.role === "cliente" && (
            <Action secondary busy={busy} onPress={becomeProvider}>
              Quiero ofrecer mis servicios
            </Action>
          )}
          <NavLink href="/seguridad">Verificación en dos pasos</NavLink>
          {profile.role === "admin" && (
            <NavLink href="/administracion">
              Revisar solicitudes de prestadores
            </NavLink>
          )}
        </>
      )}
      {isSignedIn && (
        <Action
          secondary
          onPress={() => void signOut().then(() => router.replace("/"))}
        >
          Cerrar sesión
        </Action>
      )}
    </AuthShell>
  );
}
