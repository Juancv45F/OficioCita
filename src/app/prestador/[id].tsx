import { useAuth } from "@clerk/expo";
import { Redirect, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Text, View } from "react-native";
import { Action, AuthShell, Field, NavLink, Notice, s } from "@/components/auth-ui";
import { useApi } from "@/lib/api";
import { type CatalogProvider, formatAvailability, formatRate } from "@/lib/catalog";

export default function ProviderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isLoaded, isSignedIn } = useAuth();
  const api = useApi();
  const [provider, setProvider] = useState<CatalogProvider | null>(null);
  const [form, setForm] = useState({ service: "", date: "", time: "", address: "", description: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !id) return;
    let active = true;
    api<CatalogProvider>(`/catalog/providers/${encodeURIComponent(id)}`)
      .then((p) => {
        if (!active) return;
        setProvider(p);
        setForm((f) => ({ ...f, service: f.service || p.trades[0] || "" }));
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "No se pudo cargar el prestador.");
      });
    return () => {
      active = false;
    };
  }, [api, id, isLoaded, isSignedIn]);

  if (isLoaded && !isSignedIn) return <Redirect href="/(auth)/iniciar-sesion" />;

  const change = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  async function book() {
    setError("");
    setMessage("");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(form.time)) {
      setError("Escribe la fecha como AAAA-MM-DD y la hora como HH:MM.");
      return;
    }
    const scheduledAt = new Date(`${form.date}T${form.time}:00`);
    if (Number.isNaN(scheduledAt.getTime())) {
      setError("La fecha no es válida.");
      return;
    }
    setBusy(true);
    try {
      await api("/appointments", {
        method: "POST",
        body: JSON.stringify({
          providerId: id,
          service: form.service,
          address: form.address,
          description: form.description,
          scheduledAt: scheduledAt.toISOString(),
        }),
      });
      setMessage("Solicitud enviada. El prestador debe confirmarla; puedes seguirla en Mis citas.");
      setForm((f) => ({ ...f, date: "", time: "", description: "" }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo agendar la cita.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title={provider?.name || "Prestador"} subtitle={provider?.trades.join(" · ")}>
      {!provider && !error && <ActivityIndicator accessibilityLabel="Cargando prestador" />}
      <Notice message={error} error />
      <Notice message={message} />
      {!!message && <NavLink href="/mis-citas">Ir a Mis citas</NavLink>}
      {provider && (
        <>
          {provider.avatarUrl && (
            <Image
              accessibilityLabel={`Foto de ${provider.name}`}
              source={{ uri: provider.avatarUrl }}
              style={{ width: 88, height: 88, borderRadius: 44, alignSelf: "center" }}
            />
          )}
          <Notice message="Prestador verificado por OficioCita" />
          {!!provider.bio && <Text style={s.description}>{provider.bio}</Text>}
          <Text style={s.description}>
            {[
              provider.city && `Cobertura: ${provider.city}${provider.radiusKm ? ` (${provider.radiusKm} km)` : ""}`,
              provider.yearsExperience != null && `${provider.yearsExperience} años de experiencia`,
              formatRate(provider.rates),
            ]
              .filter(Boolean)
              .join("\n")}
          </Text>
          <Text style={s.description}>Horario: {formatAvailability(provider.availability)}</Text>

          <Text accessibilityRole="header" style={[s.label, { fontWeight: "700", fontSize: 20 }]}>
            Agendar cita
          </Text>
          <Text style={s.label}>Servicio</Text>
          <View style={[s.row, { flexWrap: "wrap" }]}>
            {provider.trades.map((trade) => (
              <Action
                key={trade}
                secondary={form.service !== trade}
                selected={form.service === trade}
                onPress={() => change("service", trade)}
              >
                {trade}
              </Action>
            ))}
          </View>
          <Field label="Fecha (AAAA-MM-DD)" value={form.date} onChangeText={(v) => change("date", v)} placeholder="2026-11-04" />
          <Field label="Hora (HH:MM)" value={form.time} onChangeText={(v) => change("time", v)} placeholder="10:00" />
          <Field
            label="Domicilio donde se hará el servicio"
            value={form.address}
            onChangeText={(v) => change("address", v)}
            autoComplete="street-address"
          />
          <Field
            label="Describe lo que necesitas (mínimo 10 caracteres)"
            value={form.description}
            onChangeText={(v) => change("description", v)}
            multiline
          />
          <Notice message="Solo verás la cita como confirmada cuando el prestador la acepte. El pago se acuerda directamente con el prestador." />
          <Action
            busy={busy}
            disabled={!form.service || !form.date || !form.time || form.address.trim().length < 5 || form.description.trim().length < 10}
            onPress={book}
          >
            Solicitar cita
          </Action>
        </>
      )}
      <NavLink href="/explore">Volver a la búsqueda</NavLink>
    </AuthShell>
  );
}
