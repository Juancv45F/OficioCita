import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { RequireSession } from "@/components/require-session";
import { openSuggestion, SearchBox } from "@/components/search-box";
import { SearchIcon } from "@/components/ui/icons";
import { SelectField } from "@/components/ui/pickers";
import {
  AppText,
  Button,
  Card,
  ErrorState,
  Grid,
  Page,
  Pagination,
  Skeleton,
  StateBlock,
} from "@/components/ui/primitives";
import { color, space } from "@/constants/theme";
import { useResource } from "@/hooks/use-resource";
import { useResponsive } from "@/hooks/use-responsive";
import { formatRate, formatRating, type CatalogProvider, type Suggestion } from "@/lib/catalog";
import { useDataClient } from "@/lib/data-client";

const PAGE_SIZE = 6;
const SEARCH_DELAY_MS = 300;

const ratingOptions = [
  { value: "", label: "Cualquier valoración" },
  { value: "4.5", label: "4.5 o más" },
  { value: "4", label: "4 o más" },
  { value: "3", label: "3 o más" },
];

type Params = { q?: string; trade?: string; zone?: string; minRating?: string; page?: string };

function ProviderCard({ provider }: { provider: CatalogProvider }) {
  return (
    <Card>
      <AppText variant="cardTitle" level={2}>
        {provider.name}
      </AppText>
      <View>
        <AppText tone="muted">
          {[provider.trades.join(", "), provider.zone].filter(Boolean).join(" · ")}
        </AppText>
        <AppText tone="muted">{formatRating(provider.ratingAverage, provider.reviewCount)}</AppText>
        <AppText tone="muted">{formatRate(provider.rates)}</AppText>
      </View>
      <Button
        variant="secondary"
        href={{ pathname: "/prestador/[id]", params: { id: provider.id } }}
        label={`Ver perfil de ${provider.name}`}
      >
        Ver perfil
      </Button>
    </Card>
  );
}

function ProviderSkeleton() {
  return (
    <Card>
      <Skeleton height={26} width="60%" />
      <Skeleton height={72} />
      <Skeleton height={48} />
    </Card>
  );
}

function Results() {
  const params = useLocalSearchParams<Params>();
  const client = useDataClient();
  const { desktop } = useResponsive();
  const q = params.q ?? "";
  const trade = params.trade ?? "";
  const zone = params.zone ?? "";
  const minRating = params.minRating ?? "";
  const page = Math.max(1, Number(params.page) || 1);
  const [query, setQuery] = useState(q);

  const filter = useCallback((next: Params) => {
    router.setParams({ ...next, page: next.page ?? undefined });
  }, []);

  useEffect(() => {
    if (query.trim() === q) return;
    const timer = setTimeout(() => filter({ q: query.trim() || undefined }), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query, q, filter]);

  const trades = useResource(useCallback(() => client.listTrades(), [client]));
  const zones = useResource(useCallback(() => client.listZones(), [client]));
  const results = useResource(
    useCallback(
      () =>
        client.listProviders({
          q,
          trade,
          zone,
          minRating: minRating ? Number(minRating) : undefined,
          page,
          pageSize: PAGE_SIZE,
        }),
      [client, q, trade, zone, minRating, page],
    ),
  );

  const filtered = !!(q || trade || zone || minRating);
  const clear = () => {
    setQuery("");
    filter({ q: undefined, trade: undefined, zone: undefined, minRating: undefined });
  };
  const pick = (item: Suggestion) => {
    if (item.kind === "provider") {
      openSuggestion(item);
      return;
    }
    setQuery("");
    filter(item.kind === "zone" ? { q: undefined, zone: item.zone } : { q: undefined, trade: item.trade });
  };
  const total = results.data?.total ?? 0;
  const columns = desktop ? 2 : 1;

  return (
    <Page title="Encuentra tu oficio">
      <View style={styles.filters}>
        <SearchBox
          label="Buscar servicio"
          placeholder="Ej. fuga, contactos, chapa"
          value={query}
          onChangeText={setQuery}
          onSubmit={(text) => filter({ q: text || undefined })}
          onPick={pick}
        />
        <View style={styles.selects}>
          <View style={desktop ? styles.select : styles.selectFit}>
            <SelectField
              compact
              label="Zona"
              value={zone}
              options={[
                { value: "", label: "Todas las zonas" },
                ...(zones.data ?? []).map((value) => ({ value, label: value })),
              ]}
              onChange={(value) => filter({ zone: value || undefined })}
            />
          </View>
          <View style={desktop ? styles.select : styles.selectFit}>
            <SelectField
              compact
              label="Oficio"
              value={trade}
              options={[
                { value: "", label: "Todos los oficios" },
                ...(trades.data?.items ?? []).map((item) => ({ value: item.trade, label: item.trade })),
              ]}
              onChange={(value) => filter({ trade: value || undefined })}
            />
          </View>
          <View style={desktop ? styles.select : styles.selectFit}>
            <SelectField
              compact
              label="Valoración"
              value={minRating}
              options={ratingOptions}
              onChange={(value) => filter({ minRating: value || undefined })}
            />
          </View>
        </View>
        {filtered && (
          <Button variant="secondary" onPress={clear} style={styles.clear}>
            Limpiar filtros
          </Button>
        )}
      </View>

      {results.error ? (
        <ErrorState error={results.error} onRetry={results.reload} />
      ) : results.loading ? (
        <View style={styles.results} accessibilityLabel="Cargando prestadores">
          <Grid columns={columns}>
            {[0, 1].map((item) => (
              <ProviderSkeleton key={item} />
            ))}
          </Grid>
        </View>
      ) : total === 0 ? (
        <StateBlock
          icon={<SearchIcon tint={color.muted} />}
          title="Sin resultados"
          message="No encontramos prestadores con esa búsqueda. Prueba con otra palabra, otra colonia o quita un filtro."
          action={
            filtered ? (
              <Button variant="secondary" onPress={clear}>
                Limpiar filtros
              </Button>
            ) : undefined
          }
        />
      ) : (
        <View style={styles.results}>
          <AppText variant="smallStrong" tone="muted" accessibilityLiveRegion="polite">
            {total} {total === 1 ? "prestador encontrado" : "prestadores encontrados"}
          </AppText>
          <Grid columns={columns}>
            {(results.data?.items ?? []).map((provider) => (
              <ProviderCard key={provider.id} provider={provider} />
            ))}
          </Grid>
          <Pagination
            page={page}
            total={total}
            pageSize={PAGE_SIZE}
            onChange={(next) => router.setParams({ page: String(next) })}
          />
        </View>
      )}
    </Page>
  );
}

export default function Search() {
  return (
    <RequireSession>
      <Results />
    </RequireSession>
  );
}

const styles = StyleSheet.create({
  filters: { gap: space.sm, zIndex: 10 },
  selects: { flexDirection: "row", gap: space.xs },
  select: { flex: 1, minWidth: 0 },
  selectFit: { flexGrow: 1, flexShrink: 1, flexBasis: "auto", minWidth: 0 },
  clear: { alignSelf: "flex-start" },
  results: { gap: space.md },
});
