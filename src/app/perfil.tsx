import { useClerk, useReverification, useUser } from "@clerk/expo";
import { Redirect, router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Image, StyleSheet, View } from "react-native";
import { KycUpload } from "@/components/kyc-upload";
import { ReviewCard } from "@/components/review-card";
import {
  AppText,
  Button,
  Card,
  ErrorState,
  Notice,
  Page,
  Skeleton,
  TextField,
} from "@/components/ui/primitives";
import { color, component, radius, space } from "@/constants/theme";
import { useProfile } from "@/hooks/use-profile";
import { useApi } from "@/lib/api";
import { useResource } from "@/hooks/use-resource";
import { USE_MOCKS, useDataClient } from "@/lib/data-client";
import { mockAccount } from "@/lib/mock/fixtures";
import { takeReturnTo } from "@/lib/return-to";
import { enablePush, pushSupported } from "@/lib/push";
import { uploadPhoto } from "@/lib/uploads";

const statuses: Record<string, string> = {
  pendiente_documentos: "Completa tu solicitud",
  en_revision: "Solicitud en revisión",
  requiere_correcciones: "Necesitamos algunas correcciones",
  verificado: "Prestador verificado",
  rechazado: "Solicitud no aprobada",
  suspendido: "Cuenta de prestador suspendida",
};

const roleLabels: Record<string, string> = {
  cliente: "Cuenta de cliente",
  prestador: "Cuenta de prestador",
  admin: "Cuenta de administración",
};

function Notifications() {
  const api = useApi();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ text: "", error: false });
  const run = (action: () => Promise<string>) => async () => {
    setBusy(true);
    try {
      setMessage({ text: await action(), error: false });
    } catch (e) {
      setMessage({ text: e instanceof Error ? e.message : "No se pudo completar la acción.", error: true });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card>
      <AppText variant="cardTitle" level={2}>
        Notificaciones
      </AppText>
      <AppText tone="muted">Recibe avisos cuando se crea, cambia o confirma una cita.</AppText>
      <Button
        variant="secondary"
        busy={busy}
        onPress={run(async () => {
          await enablePush(api);
          return "Notificaciones activadas en este dispositivo.";
        })}
      >
        Activar notificaciones
      </Button>
      <Button
        variant="ghost"
        disabled={busy}
        onPress={run(async () => {
          await enablePush(api);
          const { sent } = await api<{ sent: number }>("/api/v1/notificaciones/prueba", { method: "POST" });
          return sent ? "Notificación de prueba enviada." : "El servidor no pudo enviar la notificación.";
        })}
      >
        Probar notificación
      </Button>
      <Notice message={message.text} error={message.error} />
    </Card>
  );
}

function MyReviews() {
  const client = useDataClient();
  const [message, setMessage] = useState("");
  const reviews = useResource(useCallback(() => client.listMyReviews(), [client]));
  const { reload } = reviews;
  useFocusEffect(useCallback(() => reload(), [reload]));
  return (
    <View style={styles.section}>
      <AppText variant="section" level={2}>
        Mis reseñas
      </AppText>
      <Notice message={message} />
      {reviews.error ? (
        <ErrorState error={reviews.error} onRetry={reload} />
      ) : !reviews.data ? (
        <Skeleton height={140} />
      ) : reviews.data.length === 0 ? (
        <AppText tone="muted">Cuando reseñes una cita completada aparecerá aquí.</AppText>
      ) : (
        reviews.data.map((review) => (
          <ReviewCard
            key={review.id}
            review={review}
            title={`Tu experiencia con ${review.providerName.split(" ")[0]}`}
            onDeleted={() => {
              setMessage("Reseña eliminada.");
              reload();
            }}
          />
        ))
      )}
    </View>
  );
}

export default function ProfileScreen() {
  const { profile, loading, error, isSignedIn, refresh, api } = useProfile();
  const { signOut } = useClerk();
  const { user } = useUser();
  const deleteClerkAccount = useReverification(() => user?.delete());
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState("");

  // Destino guardado antes de iniciar sesión (ver RequireSession)
  useEffect(() => {
    if (!isSignedIn) return;
    const destination = takeReturnTo();
    if (destination) router.replace(destination as never);
  }, [isSignedIn]);

  if (!USE_MOCKS && !loading && !isSignedIn)
    return <Redirect href="/(auth)/iniciar-sesion" />;

  async function becomeProvider() {
    setBusy(true);
    setMessage("");
    try {
      await api("/me/become-provider", { method: "POST" });
      await refresh();
      router.push("/registro-prestador");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "No se pudo actualizar el perfil.");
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
      setMessage(e instanceof Error ? e.message : "No se pudo cambiar la foto.");
    } finally {
      setBusy(false);
    }
  }
  async function deleteAccount() {
    if (!user || deletePhrase.trim().toUpperCase() !== "ELIMINAR") return;
    setBusy(true);
    setMessage("");
    try {
      await deleteClerkAccount();
      await signOut().catch(() => undefined);
      router.replace("/");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "No se pudo eliminar la cuenta. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  const demoAccount = USE_MOCKS && !profile;
  const name = demoAccount
    ? `${mockAccount.firstName} ${mockAccount.lastName}`
    : [profile?.firstName, profile?.lastName].filter(Boolean).join(" ") || "Mi cuenta";
  const photo = profile?.avatarUrl || user?.imageUrl;

  return (
    <Page title="Tu perfil">
      {!USE_MOCKS && loading && <ActivityIndicator accessibilityLabel="Cargando perfil" />}
      <Notice message={message} error />
      {!USE_MOCKS && !!error && <ErrorState error={new Error(error)} onRetry={refresh} />}

      {(demoAccount || profile) && (
        <View style={styles.column}>
          <Card>
            {!!profile && !!photo && (
              <Image
                accessibilityLabel="Tu foto de perfil"
                source={{ uri: photo }}
                style={styles.avatar}
              />
            )}
            <AppText variant="cardTitle" level={2}>
              {name}
            </AppText>
            {!!profile && <AppText tone="muted">{profile.email}</AppText>}
            <AppText tone="muted">
              {profile ? (roleLabels[profile.role] ?? profile.role) : roleLabels.cliente}
            </AppText>
            <Button href="/mis-citas">Ver mis citas</Button>
            {!!profile && (
              <Button variant="secondary" busy={busy} onPress={avatar}>
                Cambiar foto
              </Button>
            )}
          </Card>
        </View>
      )}

      {(USE_MOCKS || !!profile) && (
        <View style={styles.column}>
          <MyReviews />
        </View>
      )}

      {!!profile && pushSupported && (
        <View style={styles.column}>
          <Notifications />
        </View>
      )}

      {profile?.role === "prestador" && (
        <View style={styles.column}>
          <KycUpload />
        </View>
      )}

      {!!profile?.provider && (
        <View style={styles.column}>
          <Card>
            <AppText variant="cardTitle" level={2}>
              Tu solicitud de prestador
            </AppText>
            <Notice message={statuses[profile.provider.status] || profile.provider.status} />
            <Notice message={profile.provider.statusReason || ""} />
            {["pendiente_documentos", "requiere_correcciones"].includes(profile.provider.status) && (
              <Button variant="secondary" href="/registro-prestador">
                Completar solicitud de prestador
              </Button>
            )}
            {profile.provider.status !== "verificado" && (
              <>
                <AppText tone="muted">
                  Mientras se verifica tu perfil puedes buscar prestadores verificados y agendar citas con ellos.
                </AppText>
                <Button variant="ghost" href="/explore">
                  Buscar prestadores
                </Button>
              </>
            )}
          </Card>
        </View>
      )}

      {!!profile && (
        <View style={styles.column}>
          <Card>
            <AppText variant="cardTitle" level={2}>
              Cuenta
            </AppText>
            {profile.role === "cliente" && (
              <Button variant="secondary" busy={busy} onPress={becomeProvider}>
                Quiero ofrecer mis servicios
              </Button>
            )}
            <Button variant="ghost" href="/seguridad">
              Verificación en dos pasos
            </Button>
            {profile.role === "admin" && (
              <Button variant="ghost" href="/administracion">
                Revisar solicitudes de prestadores
              </Button>
            )}
          </Card>
        </View>
      )}

      {!!isSignedIn && (
        <View style={[styles.column, styles.section]}>
          <Button
            variant="secondary"
            onPress={() => void signOut().then(() => router.replace("/"))}
          >
            Cerrar sesión
          </Button>
          {confirmDelete ? (
            <Card>
              <Notice
                message="Esta acción eliminará tu cuenta de OficioCita y cerrará tu sesión. No podrás deshacerla."
                error
              />
              <TextField
                label="Escribe ELIMINAR para confirmar"
                value={deletePhrase}
                onChangeText={setDeletePhrase}
                autoCapitalize="characters"
                autoCorrect={false}
              />
              <Button
                variant="danger"
                busy={busy}
                disabled={deletePhrase.trim().toUpperCase() !== "ELIMINAR"}
                onPress={deleteAccount}
              >
                Eliminar mi cuenta
              </Button>
              <Button
                variant="secondary"
                disabled={busy}
                onPress={() => {
                  setConfirmDelete(false);
                  setDeletePhrase("");
                }}
              >
                Cancelar
              </Button>
            </Card>
          ) : (
            <Button variant="ghost" disabled={busy} onPress={() => setConfirmDelete(true)}>
              Eliminar cuenta
            </Button>
          )}
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  column: { width: "100%", maxWidth: 760 },
  section: { gap: space.md },
  avatar: {
    width: component.avatar.size,
    height: component.avatar.size,
    borderRadius: radius.pill,
    backgroundColor: color.tint,
  },
});
