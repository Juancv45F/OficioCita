import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { RequireSession } from "@/components/require-session";
import { ReviewCard } from "@/components/review-card";
import { ArrowLeftIcon } from "@/components/ui/icons";
import {
  AppText,
  Button,
  Card,
  ErrorState,
  Notice,
  Page,
  Pagination,
  Panel,
  Skeleton,
} from "@/components/ui/primitives";
import { color, component, radius, space } from "@/constants/theme";
import { useResource } from "@/hooks/use-resource";
import { useResponsive } from "@/hooks/use-responsive";
import {
  formatAvailability,
  formatRate,
  formatRating,
  initials,
  type CatalogProvider,
} from "@/lib/catalog";
import { useDataClient } from "@/lib/data-client";

const REVIEWS_PAGE_SIZE = 5;

function Avatar({ provider }: { provider: CatalogProvider }) {
  if (provider.avatarUrl)
    return (
      <Image
        accessibilityLabel={`Foto de ${provider.name}`}
        source={{ uri: provider.avatarUrl }}
        style={styles.avatar}
      />
    );
  return (
    <View style={[styles.avatar, styles.avatarInitials]} aria-hidden>
      <AppText variant="section" tone="brand">
        {initials(provider.name)}
      </AppText>
    </View>
  );
}

function Reviews({ providerId, onChanged }: { providerId: string; onChanged: () => void }) {
  const client = useDataClient();
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const reviews = useResource(
    useCallback(
      () => client.listReviews(providerId, { page, pageSize: REVIEWS_PAGE_SIZE }),
      [client, providerId, page],
    ),
  );
  const total = reviews.data?.total ?? 0;

  return (
    <View style={styles.section}>
      <AppText variant="section" level={2}>
        Comentarios
      </AppText>
      <Notice message={message} />
      {reviews.error ? (
        <ErrorState error={reviews.error} onRetry={reviews.reload} />
      ) : reviews.loading ? (
        <Skeleton height={120} />
      ) : total === 0 ? (
        <AppText tone="muted">Este prestador todavía no tiene reseñas.</AppText>
      ) : (
        <>
          {(reviews.data?.items ?? []).map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onDeleted={() => {
                setMessage("Reseña eliminada.");
                reviews.reload();
                onChanged();
              }}
            />
          ))}
          <Pagination page={page} total={total} pageSize={REVIEWS_PAGE_SIZE} onChange={setPage} />
        </>
      )}
    </View>
  );
}

function Detail({ id }: { id: string }) {
  const client = useDataClient();
  const { desktop } = useResponsive();
  const provider = useResource(useCallback(() => client.getProvider(id), [client, id]));
  const { reload } = provider;
  useFocusEffect(useCallback(() => reload(), [reload]));
  const data = provider.data;

  const back = (
    <Button
      variant="surface"
      icon={<ArrowLeftIcon size={component.icon.md} />}
      onPress={() => (router.canGoBack() ? router.back() : router.replace("/explore"))}
      style={desktop ? styles.back : undefined}
    >
      Volver a resultados
    </Button>
  );

  if (provider.error)
    return (
      <Page title="Perfil del prestador">
        {back}
        <ErrorState error={provider.error} onRetry={provider.reload} />
      </Page>
    );

  if (!data)
    return (
      <Page title="Perfil del prestador">
        {back}
        <View accessibilityLabel="Cargando prestador" style={styles.section}>
          <Skeleton height={64} width={64} />
          <Skeleton height={36} width="60%" />
          <Skeleton height={120} />
        </View>
      </Page>
    );

  const services = data.services?.length ? data.services : data.trades;
  const availability = formatAvailability(data.availability);

  const request = (
    <Panel>
      <AppText variant="cardTitle" level={2}>
        Organiza tu próxima visita
      </AppText>
      <AppText>Propón una fecha. El prestador revisará tu solicitud.</AppText>
      <Button href={{ pathname: "/prestador/[id]/crear-cita", params: { id: data.id } }}>
        Solicitar cita
      </Button>
    </Panel>
  );

  return (
    <Page title="Perfil del prestador">
      {back}
      <View style={desktop ? styles.columns : styles.section}>
        <View style={[styles.section, desktop && styles.main]}>
          <Avatar provider={data} />
          <AppText variant="title" level={2}>
            {data.name}
          </AppText>
          <AppText tone="muted">
            {[data.trades.join(", "), data.zone].filter(Boolean).join(" · ")}
          </AppText>
          <AppText variant="bodyStrong" tone="brand">
            {formatRating(data.ratingAverage, data.reviewCount)}
          </AppText>
          {!!data.bio && <AppText>{data.bio}</AppText>}
          <Card>
            <AppText variant="cardTitle" level={2}>
              Servicios
            </AppText>
            {services.map((service) => (
              <AppText key={service} tone="muted">
                {service}
              </AppText>
            ))}
          </Card>
          <Card>
            <AppText variant="cardTitle" level={2}>
              Precio y cobertura
            </AppText>
            <AppText tone="muted">{formatRate(data.rates)}</AppText>
            {!!data.zone && (
              <AppText tone="muted">
                Atiende desde {data.zone}
                {data.radiusKm ? `, hasta a ${data.radiusKm} km` : ""}
              </AppText>
            )}
            {data.yearsExperience != null && (
              <AppText tone="muted">{data.yearsExperience} años de experiencia</AppText>
            )}
            {!!availability && <AppText tone="muted">{availability}</AppText>}
          </Card>
          {!desktop && request}
          <Reviews providerId={data.id} onChanged={reload} />
        </View>
        {desktop && <View style={styles.aside}>{request}</View>}
      </View>
    </Page>
  );
}

export default function ProviderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <RequireSession>
      <Detail id={id} />
    </RequireSession>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: "flex-start" },
  section: { gap: space.md },
  columns: { flexDirection: "row", gap: space.xxl, alignItems: "flex-start" },
  main: { flex: 1, minWidth: 0 },
  aside: { flex: 1, minWidth: 0 },
  avatar: {
    width: component.avatar.size,
    height: component.avatar.size,
    borderRadius: radius.pill,
  },
  avatarInitials: {
    backgroundColor: color.tint,
    alignItems: "center",
    justifyContent: "center",
  },
});
