import { useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { AppointmentForm } from "@/components/appointment-form";
import { RequireSession } from "@/components/require-session";
import {
  AppText,
  Button,
  Card,
  ErrorState,
  Page,
  Skeleton,
} from "@/components/ui/primitives";
import { useResource } from "@/hooks/use-resource";
import { formatFolio, toScheduledAt, type Appointment } from "@/lib/catalog";
import { useDataClient } from "@/lib/data-client";
import { notifyLocal } from "@/lib/push";

function CreateAppointment({ id }: { id: string }) {
  const client = useDataClient();
  const provider = useResource(useCallback(() => client.getProvider(id), [client, id]));
  const [created, setCreated] = useState<Appointment | null>(null);

  if (created)
    return (
      <Page title="Solicitud enviada">
        <Card>
          <AppText variant="cardTitle" level={2} accessibilityLiveRegion="polite">
            Pendiente · Folio {formatFolio(created.id, created.folio)}
          </AppText>
          <AppText tone="muted">
            {provider.data?.name} revisará tu solicitud. Verás la cita como confirmada cuando la acepte.
          </AppText>
          <Button href="/mis-citas">Ir a Mis citas</Button>
        </Card>
      </Page>
    );

  return (
    <Page title="Crear cita">
      {provider.error ? (
        <ErrorState error={provider.error} onRetry={provider.reload} />
      ) : !provider.data ? (
        <Skeleton height={320} />
      ) : (
        <AppointmentForm
          provider={provider.data}
          initial={{
            service: provider.data.services?.[0] ?? provider.data.trades[0] ?? "",
            date: "",
            time: "",
            address: "",
            description: "",
          }}
          submitLabel="Enviar solicitud"
          backHref={`/prestador/${id}`}
          onSubmit={async ({ date, time, ...values }) => {
            const appointment = await client.createAppointment({
              ...values,
              providerId: id,
              scheduledAt: toScheduledAt(date, time),
            });
            setCreated(appointment);
            void notifyLocal(
              "Solicitud enviada",
              `Folio ${formatFolio(appointment.id, appointment.folio)} · ${provider.data?.name ?? ""} revisará tu solicitud.`,
            ).catch(() => undefined);
          }}
        />
      )}
    </Page>
  );
}

export default function CreateAppointmentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <RequireSession>
      <CreateAppointment id={id} />
    </RequireSession>
  );
}
