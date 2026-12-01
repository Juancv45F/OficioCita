import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMemo } from "react";
import { useApi } from "@/lib/api";
import type {
  Appointment,
  AppointmentLists,
  AppointmentPatch,
  AppointmentStatusAction,
  CatalogProvider,
  MyReview,
  NewAppointment,
  Paginated,
  ProviderQuery,
  Review,
  Suggestion,
  TopTrade,
  TradeCount,
} from "@/lib/catalog";
import { buildSuggestions, rankProviders, rankTrades } from "@/lib/catalog";
import { mockClient } from "@/lib/mock/client";
import { cachedProviders, networkFirst, offlineFallback, rememberProviders } from "@/lib/offline-cache";

/** Para usar los datos simulados: EXPO_PUBLIC_USE_MOCKS=true. Este es el único punto de cambio. */
export const USE_MOCKS = process.env.EXPO_PUBLIC_USE_MOCKS === "true";

export type OficioCitaClient = {
  listTrades(): Promise<{ items: TradeCount[] }>;
  listTopTrades(): Promise<TopTrade[]>;
  listTopProviders(): Promise<CatalogProvider[]>;
  listZones(): Promise<string[]>;
  suggest(query: string): Promise<Suggestion[]>;
  listProviders(query: ProviderQuery): Promise<Paginated<CatalogProvider>>;
  getProvider(id: string): Promise<CatalogProvider>;
  listReviews(
    providerId: string,
    page: { page: number; pageSize: number },
  ): Promise<Paginated<Review>>;
  listMyReviews(): Promise<MyReview[]>;
  createReview(appointmentId: string, review: { rating: number; comment: string }): Promise<unknown>;
  deleteReview(id: string): Promise<unknown>;
  listAppointments(): Promise<AppointmentLists>;
  getAppointment(id: string): Promise<Appointment>;
  createAppointment(input: NewAppointment): Promise<Appointment>;
  updateAppointment(id: string, patch: AppointmentPatch): Promise<Appointment>;
  changeAppointmentStatus(id: string, action: AppointmentStatusAction): Promise<unknown>;
};

type Api = ReturnType<typeof useApi>;

function queryString(values: Record<string, string | number | undefined>) {
  const params = Object.entries(values)
    .filter(([, value]) => value !== undefined && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`);
  return params.length ? `?${params.join("&")}` : "";
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  body: JSON.stringify(body),
});

// El contrato vigente llama city a la zona. Cuando el backend adopte zone, se quita esta conversión
type ApiProvider = Omit<CatalogProvider, "zone"> & { city: string | null };
const fromApi = ({ city, ...provider }: ApiProvider): CatalogProvider => ({ ...provider, zone: city });

function createApiClient(api: Api): OficioCitaClient {
  const client: OficioCitaClient = {
    listTrades: () => networkFirst(AsyncStorage, "/catalog/trades", () => api("/catalog/trades")),
    // Faltan endpoints de ranking: se calcula sobre la primera página amplia del catálogo
    listTopTrades: async () => rankTrades((await client.listProviders({ pageSize: 100 })).items),
    listTopProviders: async () =>
      rankProviders((await client.listProviders({ pageSize: 100 })).items),
    // El contrato no tiene un listado de zonas: se deriva del catálogo
    listZones: async () => {
      const { items } = await client.listProviders({ pageSize: 100 });
      return [...new Set(items.flatMap((item) => (item.zone ? [item.zone] : [])))].sort((a, b) =>
        a.localeCompare(b, "es"),
      );
    },
    // Falta GET /catalog/suggest: se deriva de los listados con varias peticiones por búsqueda
    suggest: async (query) => {
      const text = query.trim();
      const [trades, zones, providers] = await Promise.all([
        client.listTrades(),
        client.listZones(),
        text ? client.listProviders({ q: text, pageSize: 5 }) : null,
      ]);
      return buildSuggestions({
        query: text,
        trades: trades.items,
        zones,
        providers: providers?.items ?? [],
      });
    },
    listProviders: ({ zone, ...query }) => {
      const path = `/catalog/providers${queryString({ ...query, city: zone })}`;
      return offlineFallback(
        AsyncStorage,
        path,
        async () => {
          const page = await api<Paginated<ApiProvider>>(path);
          const items = page.items.map(fromApi);
          await rememberProviders(AsyncStorage, items);
          return { ...page, items };
        },
        // shortcut: sin red y sin esa consulta exacta se muestra todo el directorio guardado, sin filtros
        async () => {
          const items = Object.values(await cachedProviders<CatalogProvider>(AsyncStorage));
          return items.length ? { items, total: items.length, page: 1, pageSize: items.length } : undefined;
        },
      );
    },
    getProvider: (id) =>
      offlineFallback(
        AsyncStorage,
        `/catalog/providers/${id}`,
        async () => fromApi(await api<ApiProvider>(`/catalog/providers/${encodeURIComponent(id)}`)),
        async () => (await cachedProviders<CatalogProvider>(AsyncStorage))[id],
      ),
    listReviews: (id, page) => {
      const path = `/catalog/providers/${encodeURIComponent(id)}/reviews${queryString(page)}`;
      return networkFirst(AsyncStorage, path, () => api(path));
    },
    listMyReviews: () => api("/reviews/me"),
    createReview: (id, review) => api(`/appointments/${id}/review`, json("POST", review)),
    deleteReview: (id) => api(`/reviews/${id}`, { method: "DELETE" }),
    listAppointments: () => api("/appointments/me"),
    getAppointment: async (id) => {
      const { asClient } = await client.listAppointments();
      const found = asClient.find((item) => item.id === id);
      if (!found) throw new Error("No encontramos esa cita. Revisa tu lista en Mis citas.");
      return found;
    },
    createAppointment: (input) => api("/appointments", json("POST", input)),
    updateAppointment: (id, patch) => api(`/appointments/${id}`, json("PATCH", patch)),
    changeAppointmentStatus: (id, action) =>
      api(`/appointments/${id}/status`, json("PATCH", { action })),
  };
  return client;
}

export function useDataClient() {
  const api = useApi();
  return useMemo(() => (USE_MOCKS ? mockClient : createApiClient(api)), [api]);
}
