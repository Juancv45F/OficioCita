import { useAuth } from "@clerk/expo";
import { Redirect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Action, AuthShell, colors, NavLink, Notice, s } from "@/components/auth-ui";
import { useApi } from "@/lib/api";
import {
  type Appointment,
  appointmentStatusLabel,
  formatDateTime,
} from "@/lib/catalog";

type Lists = { asClient: Appointment[]; asProvider: Appointment[]; loadedAt: number };
type StatusAction = "cancelar" | "confirmar" | "rechazar" | "completar";

const fullName = (p?: { firstName: string | null; lastName: string | null }) =>
  [p?.firstName, p?.lastName].filter(Boolean).join(" ") || "Usuario de OficioCita";

export default function Appointments() {
  const { isLoaded, isSignedIn } = useAuth();
  const api = useApi();
  const [lists, setLists] = useState<Lists | null>(null);
  const [tab, setTab] = useState<"cliente" | "prestador">("cliente");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(
    () =>
      api<Omit<Lists, "loadedAt">>("/appointments/me").then(
        (data) => ({ lists: { ...data, loadedAt: Date.now() }, error: "" }),
        (e) => ({
          lists: null,
          error: e instanceof Error ? e.message : "No se pudieron cargar tus citas.",
        }),
      ),
    [api],
  );
  const apply = (result: Awaited<ReturnType<typeof load>>) => {
    if (result.lists) setLists(result.lists);
    setError(result.error);
  };

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let active = true;
    void load().then((result) => {
      if (!active) return;
      if (result.lists) setLists(result.lists);
      setError(result.error);
    });
    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn, load]);

  if (isLoaded && !isSignedIn) return <Redirect href="/(auth)/iniciar-sesion" />;

  async function update(id: string, action: StatusAction) {
    setBusyId(id);
    setError("");
    try {
      await api(`/appointments/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ action }),
      });
      apply(await load());
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo actualizar la cita.");
    } finally {
      setBusyId("");
    }
  }

  const receives = !!lists?.asProvider.length;
  const items = tab === "prestador" ? lists?.asProvider : lists?.asClient;
  const now = lists?.loadedAt ?? 0;

  return (
    <AuthShell title="Mis citas">
      {!lists && !error && <ActivityIndicator accessibilityLabel="Cargando citas" />}
      <Notice message={error} error />
      {receives && (
        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <Action secondary={tab !== "cliente"} selected={tab === "cliente"} onPress={() => setTab("cliente")}>
              Solicitadas
            </Action>
          </View>
          <View style={{ flex: 1 }}>
            <Action secondary={tab !== "prestador"} selected={tab === "prestador"} onPress={() => setTab("prestador")}>
              Recibidas
            </Action>
          </View>
        </View>
      )}
      {lists && !items?.length && (
        <>
          <Notice message="Todavía no tienes citas." />
          <NavLink href="/explore">Buscar prestadores</NavLink>
        </>
      )}
      {items?.map((a) => {
        const future = new Date(a.scheduledAt).getTime() > now;
        const active = a.status === "pendiente" || a.status === "confirmada";
        const asProvider = tab === "prestador";
        return (
          <View key={a.id} style={{ gap: 6, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.border }}>
            <Text style={[s.label, { fontWeight: "700" }]}>
              {a.service} · {asProvider ? fullName(a.client) : fullName(a.provider?.user)}
            </Text>
            <Text style={s.description}>{formatDateTime(a.scheduledAt)}</Text>
            <Text style={s.description}>{a.address}</Text>
            <Text style={[s.description, { fontSize: 14 }]}>{a.description}</Text>
            <Notice message={appointmentStatusLabel[a.status] + (a.statusReason ? `: ${a.statusReason}` : "")} />
            {asProvider && a.status === "pendiente" && (
              <View style={s.row}>
                <View style={{ flex: 1 }}>
                  <Action busy={busyId === a.id} onPress={() => update(a.id, "confirmar")}>Confirmar</Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action secondary busy={busyId === a.id} onPress={() => update(a.id, "rechazar")}>Rechazar</Action>
                </View>
              </View>
            )}
            {asProvider && a.status === "confirmada" && !future && (
              <Action busy={busyId === a.id} onPress={() => update(a.id, "completar")}>Marcar como completada</Action>
            )}
            {active && future && (asProvider ? a.status === "confirmada" : true) && (
              <Action secondary busy={busyId === a.id} onPress={() => update(a.id, "cancelar")}>Cancelar cita</Action>
            )}
          </View>
        );
      })}
    </AuthShell>
  );
}
