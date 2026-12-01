import { router, useLocalSearchParams } from "expo-router";
import { useCallback } from "react";
import { AppointmentForm } from "@/components/appointment-form";
import { RequireSession } from "@/components/require-session";
import { Button, ErrorState, Notice, Page, Skeleton } from "@/components/ui/primitives";
import { useResource } from "@/hooks/use-resource";
import {
  formatFolio,
  toDateKey,
  toScheduledAt,
  toTimeKey,
  type AppointmentPatch,
} from "@/lib/catalog";
import { useDataClient } from "@/lib/data-client";

function EditAppointment({ id }: { id: string }) {
  const client = useDataClient();
  const resource = useResource(
    useCallback(async () => {
      const appointment = await client.getAppointment(id);
      const provider = await client.getProvider(appointment.provider?.id ?? "");
      return { appointment, provider };
    }, [client, id]),
  );

  if (resource.error)
    return (
      <Page title="Editar cita">
        <ErrorState error={resource.error} onRetry={resource.reload} />
      </Page>
    );
  if (!resource.data)
    return (
      <Page title="Editar cita">
        <Skeleton height={320} />
      </Page>
    );

  const { appointment, provider } = resource.data;
  if (appointment.status !== "pendiente")
    return (
      <Page title="Editar cita">
        <Notice message="Esta cita cambió de estado y ya no se puede editar. Revisa su estado en Mis citas." />
        <Button href="/mis-citas">Ir a Mis citas</Button>
      </Page>
    );

  const scheduled = new Date(appointment.scheduledAt);
  return (
    <Page title="Editar cita">
      <AppointmentForm
        provider={provider}
        heading={`Pendiente · Folio ${formatFolio(appointment.id, appointment.folio)}`}
        initial={{
          service: appointment.service,
          date: toDateKey(scheduled),
          time: toTimeKey(scheduled),
          address: appointment.address,
          description: appointment.description,
        }}
        submitLabel="Guardar cambios"
        backHref="/mis-citas"
        onSubmit={async ({ date, time, service, address, description }) => {
          const scheduledAt = toScheduledAt(date, time);
          const patch: AppointmentPatch = {};
          if (service !== appointment.service) patch.service = service;
          if (address !== appointment.address) patch.address = address;
          if (description !== appointment.description) patch.description = description;
          if (scheduledAt !== scheduled.toISOString()) patch.scheduledAt = scheduledAt;
          await client.updateAppointment(id, patch);
          router.replace({ pathname: "/mis-citas", params: { aviso: "guardada" } });
        }}
      />
    </Page>
  );
}

export default function EditAppointmentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <RequireSession>
      <EditAppointment id={id} />
    </RequireSession>
  );
}
