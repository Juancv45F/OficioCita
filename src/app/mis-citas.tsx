import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { RequireSession } from "@/components/require-session";
import { ConfirmDialog } from "@/components/ui/dialog";
import {
  AppText,
  Button,
  Card,
  ErrorState,
  Grid,
  Notice,
  Page,
  Pill,
  Skeleton,
  StateBlock,
} from "@/components/ui/primitives";
import { color, component, radius, space } from "@/constants/theme";
import { useResource } from "@/hooks/use-resource";
import { useResponsive } from "@/hooks/use-responsive";
import {
  appointmentStatusLabel,
  formatDateShort,
  formatFolio,
  personName,
  type Appointment,
  type AppointmentStatusAction,
} from "@/lib/catalog";
import { useDataClient } from "@/lib/data-client";

type Tab = "proximas" | "historial";
type Role = "cliente" | "prestador";

const notices: Record<string, string> = {
  guardada: "Cambios guardados. El prestador verá la nueva información.",
  resena: "Gracias. Tu reseña ya se publicó en el perfil del prestador.",
};

function isUpcoming(appointment: Appointment, now: number) {
  if (appointment.status === "pendiente") return true;
  return appointment.status === "confirmada" && new Date(appointment.scheduledAt).getTime() > now;
}

function Segment<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View accessibilityRole="tablist" style={styles.segment}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.segmentItem,
              selected && styles.segmentSelected,
              pressed && styles.pressed,
            ]}
          >
            <AppText variant={selected ? "bodyStrong" : "body"} tone="brand">
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

function AppointmentCard({
  appointment,
  role,
  now,
  busy,
  onCancel,
  onStatus,
}: {
  appointment: Appointment;
  role: Role;
  now: number;
  busy: boolean;
  onCancel: () => void;
  onStatus: (action: AppointmentStatusAction) => void;
}) {
  const { id, status, statusReason, service, reviewId } = appointment;
  const future = new Date(appointment.scheduledAt).getTime() > now;
  const active = status === "pendiente" || status === "confirmada";
  const asProvider = role === "prestador";
  const person = asProvider ? personName(appointment.client) : personName(appointment.provider?.user);
  return (
    <Card>
      <AppText variant="cardTitle" level={2}>
        {service}
      </AppText>
      <View>
        <AppText tone="muted">{person}</AppText>
        <AppText tone="muted">{formatDateShort(appointment.scheduledAt)}</AppText>
        <AppText tone="muted">Folio {formatFolio(id, appointment.folio)}</AppText>
      </View>
      <Pill
        label={appointmentStatusLabel[status]}
        muted={status === "cancelada"}
        danger={status === "rechazada"}
      />
      {!!statusReason && <AppText variant="small">{statusReason}</AppText>}

      {asProvider && status === "pendiente" && (
        <>
          <Button busy={busy} onPress={() => onStatus("confirmar")}>
            Confirmar
          </Button>
          <Button variant="secondary" busy={busy} onPress={() => onStatus("rechazar")}>
            Rechazar
          </Button>
        </>
      )}
      {asProvider && status === "confirmada" && !future && (
        <Button busy={busy} onPress={() => onStatus("completar")}>
          Marcar como completada
        </Button>
      )}
      {!asProvider && status === "pendiente" && (
        <Button href={{ pathname: "/citas/[id]/editar", params: { id } }} label={`Editar cita ${service}`}>
          Editar cita
        </Button>
      )}
      {!asProvider && status === "completada" && !reviewId && (
        <Button href={{ pathname: "/citas/[id]/resena", params: { id } }} label={`Reseñar cita ${service}`}>
          Dejar reseña
        </Button>
      )}
      {!asProvider && status === "completada" && !!reviewId && (
        <AppText variant="small" tone="muted">
          Ya dejaste tu reseña. Puedes verla en tu perfil.
        </AppText>
      )}
      {active && future && (!asProvider || status === "confirmada") && (
        <Button variant="ghost" busy={busy} onPress={onCancel} label={`Cancelar cita ${service}`}>
          Cancelar cita
        </Button>
      )}
    </Card>
  );
}

function Appointments() {
  const params = useLocalSearchParams<{ tab?: string; aviso?: string }>();
  const client = useDataClient();
  const { desktop } = useResponsive();
  const [role, setRole] = useState<Role>("cliente");
  const [cancelling, setCancelling] = useState<Appointment | null>(null);
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const [busyId, setBusyId] = useState("");
  const tab: Tab = params.tab === "historial" ? "historial" : "proximas";

  const lists = useResource(
    useCallback(async () => {
      const data = await client.listAppointments();
      return { ...data, loadedAt: Date.now() };
    }, [client]),
  );
  const { reload } = lists;
  useFocusEffect(useCallback(() => reload(), [reload]));

  async function changeStatus(id: string, action: AppointmentStatusAction) {
    setBusyId(id);
    setFailure("");
    setMessage("");
    try {
      await client.changeAppointmentStatus(id, action);
      reload();
    } catch (e) {
      setFailure(e instanceof Error ? e.message : "No se pudo actualizar la cita. Inténtalo de nuevo.");
    } finally {
      setBusyId("");
    }
  }

  const data = lists.data;
  const now = data?.loadedAt ?? 0;
  const receives = !!data?.asProvider.length;
  const source = (role === "prestador" ? data?.asProvider : data?.asClient) ?? [];
  const items = source.filter((item) => isUpcoming(item, now) === (tab === "proximas"));
  const notice = message || notices[params.aviso ?? ""] || "";

  return (
    <Page title="Mis citas" subtitle="Consulta tus solicitudes y su estado.">
      {receives && (
        <Segment
          value={role}
          onChange={setRole}
          options={[
            { value: "cliente", label: "Solicitadas" },
            { value: "prestador", label: "Recibidas" },
          ]}
        />
      )}
      <Segment
        value={tab}
        onChange={(next) => router.setParams({ tab: next })}
        options={[
          { value: "proximas", label: "Próximas" },
          { value: "historial", label: "Historial" },
        ]}
      />
      <Notice message={notice} />
      <Notice message={failure} error />

      {lists.error && !data ? (
        <ErrorState error={lists.error} onRetry={reload} />
      ) : !data ? (
        <View accessibilityLabel="Cargando citas">
          <Skeleton height={200} />
        </View>
      ) : items.length === 0 ? (
        <StateBlock
          title={tab === "proximas" ? "No tienes citas próximas" : "Tu historial está vacío"}
          message={
            tab === "proximas"
              ? "Busca un prestador y envía tu primera solicitud."
              : "Aquí verás las citas completadas, canceladas o rechazadas."
          }
          action={
            tab === "proximas" ? (
              <Button variant="secondary" href="/explore">
                Buscar prestadores
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Grid columns={desktop ? 2 : 1}>
          {items.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              role={role}
              now={now}
              busy={busyId === appointment.id}
              onCancel={() => setCancelling(appointment)}
              onStatus={(action) => void changeStatus(appointment.id, action)}
            />
          ))}
        </Grid>
      )}
      <AppText variant="small" tone="muted">
        Las citas canceladas permanecen en tu historial.
      </AppText>

      <ConfirmDialog
        visible={!!cancelling}
        title="¿Cancelar esta cita?"
        description={
          cancelling
            ? `${cancelling.service}, ${formatDateShort(cancelling.scheduledAt)}. La cita quedará en tu historial.`
            : ""
        }
        confirmLabel="Cancelar cita"
        onClose={() => setCancelling(null)}
        onConfirm={async () => {
          if (!cancelling) return;
          await client.changeAppointmentStatus(cancelling.id, "cancelar");
          setCancelling(null);
          setMessage("Cita cancelada. Permanece en tu historial.");
          reload();
        }}
      />
    </Page>
  );
}

export default function AppointmentsScreen() {
  return (
    <RequireSession>
      <Appointments />
    </RequireSession>
  );
}

const styles = StyleSheet.create({
  segment: { flexDirection: "row", gap: space.xs },
  segmentItem: {
    flex: 1,
    maxWidth: 200,
    minHeight: component.button.height,
    borderRadius: radius.action,
    backgroundColor: color.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentSelected: { backgroundColor: color.tint },
  pressed: { opacity: 0.8 },
});
