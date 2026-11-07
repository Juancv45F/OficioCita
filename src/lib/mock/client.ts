import { ApiError } from "@/lib/api";
import {
  buildSuggestions,
  normalizeText,
  rankProviders,
  rankTrades,
  type Appointment,
  type CatalogProvider,
  type Paginated,
} from "@/lib/catalog";
import type { OficioCitaClient } from "@/lib/data-client";
import {
  buildAppointments,
  buildMyReview,
  buildReviews,
  mockAccount,
  mockProviders,
  providerRef,
  type MockAppointment,
  type MockProvider,
  type MockReview,
} from "./fixtures";
import { getMockScenario } from "./scenario";

const LATENCY_MS = 350;
const SUGGEST_LATENCY_MS = 120;
const NETWORK_MESSAGE = "No se pudo conectar con OficioCita. Comprueba tu conexión e intenta de nuevo.";
const SERVER_MESSAGE = "No se pudo completar la operación. Inténtalo de nuevo en unos minutos.";
const SLOT_TAKEN_MESSAGE = "Ese horario ya está ocupado. Elige otra hora o cambia la fecha.";

type Store = { reviews: MockReview[]; appointments: MockAppointment[]; nextId: number };

// Vive en memoria durante la sesión; se crea al primer uso para no tocar el HTML estático
let store: Store | null = null;

function db() {
  if (!store) {
    const now = new Date();
    const appointments = buildAppointments(now);
    const myReview = buildMyReview(now);
    const reviewed = appointments.find((item) => item.id === myReview.appointmentId);
    if (reviewed) reviewed.reviewId = myReview.id;
    store = { reviews: [myReview, ...buildReviews(now)], appointments, nextId: 103 };
  }
  return store;
}

async function respond<T>(produce: () => T, latency = LATENCY_MS): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, latency));
  const scenario = getMockScenario();
  if (scenario === "sin-conexion") throw new ApiError(NETWORK_MESSAGE, 0);
  if (scenario === "error") throw new ApiError(SERVER_MESSAGE, 500);
  return produce();
}

const normalize = (value: string) => normalizeText(value).trim();

function withRating(provider: MockProvider): CatalogProvider {
  const reviews = db().reviews.filter((item) => item.providerId === provider.id);
  const sum = reviews.reduce((total, item) => total + item.rating, 0);
  return {
    ...provider,
    ratingAverage: reviews.length ? Math.round((sum / reviews.length) * 10) / 10 : null,
    reviewCount: reviews.length,
  };
}

function paginate<T>(items: T[], page = 1, pageSize = 10): Paginated<T> {
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total: items.length, page, pageSize };
}

function findAppointment(id: string) {
  const found = db().appointments.find((item) => item.id === id && item.mine);
  if (!found) throw new ApiError("No encontramos esa cita. Revisa tu lista en Mis citas.", 404);
  return found;
}

function assertSlotFree(providerId: string, scheduledAt: string, ignoreId?: string) {
  const at = new Date(scheduledAt).getTime();
  const taken = db().appointments.some(
    (item) =>
      item.id !== ignoreId &&
      item.provider?.id === providerId &&
      (item.status === "pendiente" || item.status === "confirmada") &&
      new Date(item.scheduledAt).getTime() === at,
  );
  if (taken || getMockScenario() === "horario-ocupado") throw new ApiError(SLOT_TAKEN_MESSAGE, 409);
}

const publicAppointment = ({ mine: _mine, ...item }: MockAppointment): Appointment => item;

const byDateDesc = (a: { createdAt: string }, b: { createdAt: string }) =>
  b.createdAt.localeCompare(a.createdAt);

const sortedZones = () =>
  [...new Set(mockProviders.flatMap((item) => (item.zone ? [item.zone] : [])))].sort((a, b) =>
    a.localeCompare(b, "es"),
  );

function tradeCounts() {
  const counts = new Map<string, number>();
  mockProviders.forEach((item) =>
    item.trades.forEach((trade) => counts.set(trade, (counts.get(trade) ?? 0) + 1)),
  );
  return [...counts]
    .map(([trade, count]) => ({ trade, count }))
    .sort((a, b) => b.count - a.count || a.trade.localeCompare(b.trade, "es"));
}

export const mockClient: OficioCitaClient = {
  listTrades: () => respond(() => ({ items: tradeCounts() })),

  listTopTrades: () => respond(() => rankTrades(mockProviders.map(withRating))),

  listTopProviders: () => respond(() => rankProviders(mockProviders.map(withRating))),

  listZones: () => respond(sortedZones),

  suggest: (query) =>
    respond(
      () =>
        buildSuggestions({
          query,
          trades: tradeCounts(),
          providers: mockProviders,
          zones: sortedZones(),
        }),
      SUGGEST_LATENCY_MS,
    ),

  listProviders: ({ q, trade, zone, minRating, page, pageSize }) =>
    respond(() => {
      if (getMockScenario() === "sin-resultados")
        return paginate<CatalogProvider>([], page, pageSize);
      const term = normalize(q ?? "");
      const items = mockProviders
        .map(withRating)
        .filter((item) => {
          const text = normalize(
            [item.name, item.zone, item.bio, ...item.trades, ...(item.services ?? [])].join(" "),
          );
          return (
            (!term || text.includes(term)) &&
            (!trade || item.trades.includes(trade)) &&
            (!zone || item.zone === zone) &&
            (!minRating || (item.ratingAverage ?? 0) >= minRating)
          );
        })
        .sort(
          (a, b) =>
            (b.ratingAverage ?? 0) - (a.ratingAverage ?? 0) || b.reviewCount - a.reviewCount,
        );
      return paginate(items, page, pageSize);
    }),

  getProvider: (id) =>
    respond(() => {
      const found = mockProviders.find((item) => item.id === id);
      if (!found) throw new ApiError("No encontramos a este prestador. Vuelve a la búsqueda.", 404);
      return withRating(found);
    }),

  listReviews: (providerId, { page, pageSize }) =>
    respond(() =>
      paginate(
        db()
          .reviews.filter((item) => item.providerId === providerId)
          .sort(byDateDesc)
          .map(({ id, rating, comment, createdAt, authorName, isMine }) => ({
            id,
            rating,
            comment,
            createdAt,
            authorName,
            isMine,
          })),
        page,
        pageSize,
      ),
    ),

  listMyReviews: () =>
    respond(() =>
      db()
        .reviews.filter((item) => item.isMine)
        .sort(byDateDesc)
        .map((item) => ({
          ...item,
          providerName: mockProviders.find((p) => p.id === item.providerId)?.name ?? "Prestador",
        })),
    ),

  createReview: (appointmentId, { rating, comment }) =>
    respond(() => {
      const target = findAppointment(appointmentId);
      if (target.status !== "completada")
        throw new ApiError("Solo puedes reseñar citas completadas.", 400);
      if (target.reviewId) throw new ApiError("Ya dejaste una reseña para esta cita.", 409);
      const review: MockReview = {
        id: `r-mine-${appointmentId}-${Date.now()}`,
        providerId: target.provider?.id ?? "",
        appointmentId,
        rating,
        comment,
        createdAt: new Date().toISOString(),
        authorName: mockAccount.reviewerName,
        isMine: true,
      };
      db().reviews.unshift(review);
      target.reviewId = review.id;
      return review;
    }),

  deleteReview: (id) =>
    respond(() => {
      const state = db();
      if (!state.reviews.some((item) => item.id === id && item.isMine))
        throw new ApiError("Esta reseña ya no existe. Actualiza la página.", 404);
      state.reviews = state.reviews.filter((item) => item.id !== id);
      const linked = state.appointments.find((item) => item.reviewId === id);
      if (linked) linked.reviewId = null;
    }),

  listAppointments: () =>
    respond(() => ({
      asClient: db()
        .appointments.filter((item) => item.mine)
        .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))
        .map(publicAppointment),
      asProvider: [],
    })),

  getAppointment: (id) => respond(() => publicAppointment(findAppointment(id))),

  createAppointment: ({ providerId, ...input }) =>
    respond(() => {
      assertSlotFree(providerId, input.scheduledAt);
      const state = db();
      const created: MockAppointment = {
        ...input,
        id: String(state.nextId++).padStart(4, "0"),
        status: "pendiente",
        statusReason: null,
        reviewId: null,
        provider: providerRef(providerId),
        mine: true,
      };
      state.appointments.push(created);
      return publicAppointment(created);
    }),

  updateAppointment: (id, patch) =>
    respond(() => {
      const target = findAppointment(id);
      if (target.status !== "pendiente")
        throw new ApiError("Solo puedes editar citas pendientes. Actualiza Mis citas.", 400);
      if (patch.scheduledAt) assertSlotFree(target.provider?.id ?? "", patch.scheduledAt, id);
      Object.assign(target, patch);
      return publicAppointment(target);
    }),

  changeAppointmentStatus: (id, action) =>
    respond(() => {
      const target = findAppointment(id);
      if (action === "cancelar") target.status = "cancelada";
    }),
};
