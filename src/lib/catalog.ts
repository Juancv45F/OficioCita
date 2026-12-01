export type Rates = { type: "cotizacion" | "hora" | "visita"; amount?: number } | null;
export type Availability = Record<string, { from: string; to: string }[]> | null;

export type CatalogProvider = {
  id: string;
  name: string;
  avatarUrl: string | null;
  trades: string[];
  /** Fuera del contrato actual: si la API no lo envía, se muestran los oficios. */
  services?: string[];
  yearsExperience: number | null;
  bio: string | null;
  /** Colonia, barrio o delegación del municipio de Aguascalientes. */
  zone: string | null;
  radiusKm: number | null;
  rates: Rates;
  availability: Availability;
  ratingAverage: number | null;
  reviewCount: number;
};

export type Paginated<T> = { items: T[]; total: number; page: number; pageSize: number };
export type TradeCount = { trade: string; count: number };

export type ProviderQuery = {
  q?: string;
  trade?: string;
  zone?: string;
  minRating?: number;
  page?: number;
  pageSize?: number;
};

export type Review = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  authorName: string;
  isMine: boolean;
};

export type MyReview = Review & { providerId: string; providerName: string };

export type AppointmentStatus =
  | "pendiente"
  | "confirmada"
  | "rechazada"
  | "cancelada"
  | "completada";

export type AppointmentStatusAction = "cancelar" | "confirmar" | "rechazar" | "completar";

export type Appointment = {
  id: string;
  folio?: string;
  service: string;
  description: string;
  address: string;
  scheduledAt: string;
  status: AppointmentStatus;
  statusReason: string | null;
  reviewId: string | null;
  provider?: { id: string; user: { firstName: string | null; lastName: string | null } };
  client?: { firstName: string | null; lastName: string | null };
};

export type AppointmentLists = { asClient: Appointment[]; asProvider: Appointment[] };

export type NewAppointment = {
  providerId: string;
  service: string;
  description: string;
  address: string;
  scheduledAt: string;
};

export type AppointmentPatch = Partial<Omit<NewAppointment, "providerId">>;

export const appointmentStatusLabel: Record<AppointmentStatus, string> = {
  pendiente: "Pendiente de confirmar",
  confirmada: "Confirmada",
  rechazada: "Rechazada",
  cancelada: "Cancelada",
  completada: "Completada",
};

export function formatRate(rates: Rates) {
  if (!rates || rates.type === "cotizacion" || rates.amount == null)
    return "Precio por cotización";
  return `$${rates.amount} MXN por ${rates.type === "hora" ? "hora" : "visita"}`;
}

const dayKeys = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
const dayLabels: Record<string, string> = {
  lunes: "Lunes",
  martes: "Martes",
  miercoles: "Miércoles",
  jueves: "Jueves",
  viernes: "Viernes",
  sabado: "Sábado",
  domingo: "Domingo",
};

export function formatAvailability(availability: Availability) {
  if (!availability) return "";
  return Object.entries(availability)
    .map(
      ([day, ranges]) =>
        `${dayLabels[day] ?? day}: ${ranges.map((r) => `${r.from}–${r.to}`).join(", ")}`,
    )
    .join(" · ");
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("es-MX", { dateStyle: "full", timeStyle: "short" });
}

export function formatDateShort(iso: string) {
  const date = new Date(iso);
  const day = date.toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });
  return `${day} · ${toTimeKey(date)}`;
}

export function formatRating(average: number | null, count: number) {
  if (average == null || count === 0) return "Sin valoraciones";
  return `${average.toFixed(1)} de 5 · ${count} ${count === 1 ? "reseña" : "reseñas"}`;
}

export function formatFolio(id: string, folio?: string) {
  return folio ?? `OC-${id.replace(/-/g, "").slice(0, 4).toUpperCase()}`;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

export function personName(person?: { firstName: string | null; lastName: string | null }) {
  return [person?.firstName, person?.lastName].filter(Boolean).join(" ") || "Usuario de OficioCita";
}

// Fechas del formulario: "AAAA-MM-DD" y "HH:MM" en hora local
const pad = (value: number) => String(value).padStart(2, "0");

export function toDateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function toTimeKey(date: Date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function toScheduledAt(dateKey: string, time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = fromDateKey(dateKey);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

export function formatDateKey(key: string) {
  return fromDateKey(key).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const defaultRange = [{ from: "09:00", to: "18:00" }];

function rangesFor(availability: Availability, date: Date) {
  if (!availability) return defaultRange;
  return availability[dayKeys[date.getDay()]] ?? [];
}

export function isWorkingDay(availability: Availability, date: Date) {
  return rangesFor(availability, date).length > 0;
}

/** Horas de inicio de ese día, cada hora, dentro de los rangos del prestador. */
export function timeSlots(availability: Availability, dateKey: string) {
  const toMinutes = (value: string) => {
    const [hours, minutes] = value.split(":").map(Number);
    return hours * 60 + minutes;
  };
  const slots: string[] = [];
  for (const range of rangesFor(availability, fromDateKey(dateKey))) {
    for (let at = toMinutes(range.from); at + 60 <= toMinutes(range.to); at += 60)
      slots.push(`${pad(Math.floor(at / 60))}:${pad(at % 60)}`);
  }
  return slots;
}

export type Suggestion = { label: string; detail?: string } & (
  | { kind: "trade" | "problem"; trade: string }
  | { kind: "provider"; id: string }
  | { kind: "zone"; zone: string }
);

/** Problemas frecuentes y el oficio que los resuelve. `terms` amplía la coincidencia. */
const commonProblems = [
  { label: "Fuga de agua", trade: "Plomería", terms: "gotera llave tuberia" },
  { label: "Drenaje tapado", trade: "Plomería", terms: "coladera caño atascado" },
  { label: "Sanitario que no funciona", trade: "Plomería", terms: "baño wc taza" },
  { label: "Calentador sin agua caliente", trade: "Plomería", terms: "boiler" },
  { label: "Apagón en casa", trade: "Electricidad", terms: "sin luz corriente" },
  { label: "Corto circuito", trade: "Electricidad", terms: "chispas fusible pastilla" },
  { label: "Contacto sin corriente", trade: "Electricidad", terms: "enchufe" },
  { label: "Puerta que no cierra", trade: "Carpintería", terms: "bisagra" },
  { label: "Mueble roto", trade: "Carpintería", terms: "closet cajon" },
  { label: "Chapa atorada", trade: "Cerrajería", terms: "cerradura" },
  { label: "Llaves perdidas", trade: "Cerrajería", terms: "sin llave duplicado" },
  { label: "Portón atorado", trade: "Herrería", terms: "reja soldadura" },
  { label: "Humedad en la pared", trade: "Pintura", terms: "salitre goteras impermeabilizar" },
  { label: "Pared descarapelada", trade: "Pintura", terms: "repintar fachada" },
];

const MAX_SUGGESTIONS = 8;
const POPULAR_TRADES = 6;

export const normalizeText = (value: string) =>
  value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Tramo de `label` que coincide con `query`, sin distinguir acentos ni mayúsculas. */
export function matchRange(label: string, query: string): [number, number] | null {
  const needle = normalizeText(query.trim());
  if (!needle) return null;
  // Un carácter puede normalizarse a varios o a ninguno: se conserva su posición original
  const positions: number[] = [];
  let folded = "";
  Array.from(label).reduce((offset, char) => {
    const piece = normalizeText(char);
    folded += piece;
    for (let index = 0; index < piece.length; index += 1) positions.push(offset);
    return offset + char.length;
  }, 0);
  const start = folded.indexOf(needle);
  if (start < 0) return null;
  const last = positions[start + needle.length - 1];
  return [positions[start], last + Array.from(label.slice(last))[0].length];
}

function matching<T>(items: T[], text: (item: T) => string, needle: string, limit: number) {
  const found = items.filter((item) => normalizeText(text(item)).includes(needle));
  const first = found.filter((item) => normalizeText(text(item)).startsWith(needle));
  return [...first, ...found.filter((item) => !first.includes(item))].slice(0, limit);
}

/** Vacío: oficios más solicitados. Con texto: grupos en orden, sin que uno acapare la lista. */
export function buildSuggestions({
  query,
  trades,
  providers,
  zones,
}: {
  query: string;
  trades: TradeCount[];
  providers: Pick<CatalogProvider, "id" | "name" | "trades" | "zone">[];
  zones: string[];
}): Suggestion[] {
  const needle = normalizeText(query.trim());
  const trade = ({ trade: name, count }: TradeCount): Suggestion => ({
    kind: "trade",
    label: name,
    trade: name,
    detail: `${count} ${count === 1 ? "prestador" : "prestadores"}`,
  });
  if (!needle) return trades.slice(0, POPULAR_TRADES).map(trade);

  const groups: Suggestion[][] = [
    matching(trades, (item) => item.trade, needle, 3).map(trade),
    matching(commonProblems, (item) => `${item.label} ${item.terms}`, needle, 3).map((item) => ({
      kind: "problem" as const,
      label: item.label,
      trade: item.trade,
      detail: item.trade,
    })),
    matching(providers, (item) => item.name, needle, 3).map((item) => ({
      kind: "provider" as const,
      label: item.name,
      id: item.id,
      detail: [item.trades.join(", "), item.zone].filter(Boolean).join(" · "),
    })),
    matching(zones, (item) => item, needle, 2).map((zone) => ({
      kind: "zone" as const,
      label: zone,
      zone,
    })),
  ];
  while (groups.flat().length > MAX_SUGGESTIONS)
    groups.reduce((largest, group) => (group.length > largest.length ? group : largest)).pop();
  return groups.flat();
}

export type TopTrade = {
  trade: string;
  ratingAverage: number;
  reviewCount: number;
  providerCount: number;
};

/** Con menos reseñas un promedio alto dice poco: no entra en el ranking de prestadores. */
const MIN_REVIEWS_TO_RANK = 3;
const TOP_PROVIDERS = 4;

/** Oficios por valoración promedio de sus reseñas y, a igualdad, por número de reseñas. */
export function rankTrades(providers: CatalogProvider[]): TopTrade[] {
  const totals = new Map<string, { sum: number; reviews: number; providers: number }>();
  providers.forEach(({ trades, ratingAverage, reviewCount }) =>
    trades.forEach((trade) => {
      const total = totals.get(trade) ?? { sum: 0, reviews: 0, providers: 0 };
      total.sum += (ratingAverage ?? 0) * reviewCount;
      total.reviews += reviewCount;
      total.providers += 1;
      totals.set(trade, total);
    }),
  );
  return [...totals]
    .filter(([, total]) => total.reviews > 0)
    .map(([trade, total]) => ({
      trade,
      ratingAverage: Math.round((total.sum / total.reviews) * 10) / 10,
      reviewCount: total.reviews,
      providerCount: total.providers,
    }))
    .sort((a, b) => b.ratingAverage - a.ratingAverage || b.reviewCount - a.reviewCount);
}

export function rankProviders(providers: CatalogProvider[]) {
  return providers
    .filter((item) => item.reviewCount >= MIN_REVIEWS_TO_RANK)
    .sort(
      (a, b) =>
        (b.ratingAverage ?? 0) - (a.ratingAverage ?? 0) || b.reviewCount - a.reviewCount,
    )
    .slice(0, TOP_PROVIDERS);
}
