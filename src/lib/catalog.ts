export type CatalogProvider = {
  id: string;
  name: string;
  avatarUrl: string | null;
  trades: string[];
  yearsExperience: number | null;
  bio: string | null;
  city: string | null;
  radiusKm: number | null;
  rates: { type: "cotizacion" | "hora" | "visita"; amount?: number } | null;
  availability: Record<string, { from: string; to: string }[]> | null;
};

export type AppointmentStatus =
  | "pendiente"
  | "confirmada"
  | "rechazada"
  | "cancelada"
  | "completada";

export type Appointment = {
  id: string;
  service: string;
  description: string;
  address: string;
  scheduledAt: string;
  status: AppointmentStatus;
  statusReason: string | null;
  provider?: { id: string; user: { firstName: string | null; lastName: string | null } };
  client?: { firstName: string | null; lastName: string | null };
};

export const appointmentStatusLabel: Record<AppointmentStatus, string> = {
  pendiente: "Pendiente de confirmar",
  confirmada: "Confirmada",
  rechazada: "Rechazada",
  cancelada: "Cancelada",
  completada: "Completada",
};

export function formatRate(rates: CatalogProvider["rates"]) {
  if (!rates || rates.type === "cotizacion" || rates.amount == null)
    return "Precio por cotización";
  return `$${rates.amount} MXN por ${rates.type === "hora" ? "hora" : "visita"}`;
}

export function formatAvailability(availability: CatalogProvider["availability"]) {
  if (!availability) return "";
  return Object.entries(availability)
    .map(([day, ranges]) => `${day}: ${ranges.map((r) => `${r.from}–${r.to}`).join(", ")}`)
    .join(" · ");
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("es-MX", {
    dateStyle: "full",
    timeStyle: "short",
  });
}
