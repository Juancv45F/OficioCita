import { Link, type Href } from "expo-router";
import type { PropsWithChildren, ReactNode } from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { color, component, radius, space } from "@/constants/theme";
import { useInstallPrompt } from "@/hooks/use-install-prompt";
import { useResponsive } from "@/hooks/use-responsive";
import {
  formatRating,
  initials,
  type CatalogProvider,
  type TopTrade,
  type TradeCount,
} from "@/lib/catalog";
import { CheckIcon, ChevronRightIcon, StarIcon } from "./ui/icons";
import { AppText, Button, Card, ErrorState, Grid, Skeleton, StateBlock } from "./ui/primitives";

function NoProviders() {
  return (
    <StateBlock
      title="No hay prestadores por el momento"
      message="Aún no hay suficientes prestadores con reseñas. Vuelve pronto o busca por oficio."
    />
  );
}

const bandColors = {
  plain: color.background,
  surface: color.surface,
  tint: color.tint,
  brand: color.brand,
};

/** Franja a todo el ancho con el contenido centrado. */
export function Band({
  tone = "plain",
  style,
  children,
}: PropsWithChildren<{ tone?: keyof typeof bandColors; style?: StyleProp<ViewStyle> }>) {
  const { desktop, gutter } = useResponsive();
  return (
    <View
      style={[
        {
          backgroundColor: bandColors[tone],
          paddingHorizontal: gutter,
          paddingVertical: desktop ? space.huge : space.xxxl,
        },
        style,
      ]}
    >
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

function Split({
  aside,
  children,
  reverse,
}: PropsWithChildren<{ aside: ReactNode; reverse?: boolean }>) {
  const { desktop } = useResponsive();
  if (!desktop)
    return (
      <View style={styles.stack}>
        {!reverse && aside}
        {children}
        {reverse && aside}
      </View>
    );
  return (
    <View style={[styles.split, reverse && styles.splitReverse]}>
      <View style={styles.splitAside}>{aside}</View>
      <View style={styles.splitMain}>{children}</View>
    </View>
  );
}

function Heading({ title, text }: { title: string; text?: string }) {
  return (
    <View style={styles.heading}>
      <AppText variant="title" level={2}>
        {title}
      </AppText>
      {!!text && <AppText tone="muted">{text}</AppText>}
    </View>
  );
}

type HomeData = { top: TopTrade[]; providers: CatalogProvider[]; trades: TradeCount[] };
type HomeResource = { data: HomeData | null; error: unknown; reload: () => void };

function Rating({ average, count }: { average: number | null; count: number }) {
  return (
    <View style={styles.rating}>
      <StarIcon filled size={component.icon.sm} />
      <AppText variant="smallStrong" tone="brand">
        {formatRating(average, count)}
      </AppText>
    </View>
  );
}

export function TopTrades({ resource }: { resource: HomeResource }) {
  const { data, error, reload } = resource;
  return (
    <Band>
      <Split
        aside={
          <Heading
            title="Los oficios mejor valorados"
            text="Ordenados por la calificación promedio que dejan los clientes después de cada trabajo."
          />
        }
      >
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <View accessibilityLabel="Cargando oficios mejor valorados" style={styles.rows}>
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} height={72} />
            ))}
          </View>
        ) : !data.top.length ? (
          <NoProviders />
        ) : (
          <View style={styles.rows}>
            {data.top.slice(0, 3).map((item, index) => (
              <Link
                key={item.trade}
                href={{ pathname: "/explore", params: { trade: item.trade } }}
                asChild
              >
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={`Lugar ${index + 1}: ${item.trade}, ${formatRating(item.ratingAverage, item.reviewCount)}`}
                  style={styles.rankRow}
                >
                  <AppText variant="title" tone="brand" style={styles.rank}>
                    {index + 1}
                  </AppText>
                  <View style={styles.flex}>
                    <AppText variant="cardTitle">{item.trade}</AppText>
                    <Rating average={item.ratingAverage} count={item.reviewCount} />
                  </View>
                  <ChevronRightIcon size={component.icon.md} />
                </Pressable>
              </Link>
            ))}
          </View>
        )}
      </Split>
    </Band>
  );
}

export function TopProviders({ data }: { data: HomeData | null }) {
  const { desktop, wide } = useResponsive();
  const columns = wide ? 4 : desktop ? 2 : 1;
  return (
    <Band tone="tint">
      <View style={styles.stack}>
        <Heading title="Prestadores con las mejores opiniones" />
        {data && !data.providers.length ? (
          <NoProviders />
        ) : (
        <Grid columns={columns}>
          {data
            ? data.providers.map((provider) => (
                <Card key={provider.id} style={styles.providerCard}>
                  <View style={styles.providerHead}>
                    <View style={styles.avatar} aria-hidden>
                      <AppText variant="bodyStrong" tone="brand">
                        {initials(provider.name)}
                      </AppText>
                    </View>
                    <View style={styles.flex}>
                      <AppText variant="cardTitle" level={3}>
                        {provider.name}
                      </AppText>
                      <AppText variant="small" tone="muted">
                        {[provider.trades.join(", "), provider.zone].filter(Boolean).join(" · ")}
                      </AppText>
                    </View>
                  </View>
                  <Rating average={provider.ratingAverage} count={provider.reviewCount} />
                  <Button
                    variant="secondary"
                    href={{ pathname: "/prestador/[id]", params: { id: provider.id } }}
                    label={`Ver perfil de ${provider.name}`}
                    style={styles.pushDown}
                  >
                    Ver perfil
                  </Button>
                </Card>
              ))
            : [0, 1, 2, 3].map((item) => <Skeleton key={item} height={176} />)}
        </Grid>
        )}
      </View>
    </Band>
  );
}

export function AllTrades({ data }: { data: HomeData | null }) {
  return (
    <Band>
      <View style={styles.stack}>
        <Heading title="Explora por oficio" text="Todos los oficios disponibles en Aguascalientes." />
        {data && !data.trades.length ? (
          <NoProviders />
        ) : (
        <View style={styles.chips}>
          {data
            ? data.trades.map(({ trade, count }) => (
                <Link key={trade} href={{ pathname: "/explore", params: { trade } }} asChild>
                  <Pressable accessibilityRole="link" style={styles.chip}>
                    <AppText variant="bodyStrong" tone="brand">
                      {trade}
                    </AppText>
                    <AppText variant="small" tone="muted">
                      {count} {count === 1 ? "prestador" : "prestadores"}
                    </AppText>
                  </Pressable>
                </Link>
              ))
            : [0, 1, 2, 3, 4, 5].map((item) => <Skeleton key={item} height={48} width={168} />)}
        </View>
        )}
      </View>
    </Band>
  );
}

const steps = [
  ["Cuenta qué necesitas", "Escribe el problema con tus palabras, como «fuga de agua», o elige un oficio."],
  ["Compara con calma", "Revisa opiniones de otros clientes, precio, zona y días en que atiende cada prestador."],
  ["Propón día y hora", "Elige un horario disponible y escribe tu domicilio y lo que hay que hacer."],
  ["Espera la confirmación", "El prestador acepta o rechaza. Sigues el estado en Mis citas y al terminar dejas tu reseña."],
];

const slip = [
  ["Servicio", "Revisión de fuga"],
  ["Fecha propuesta", "Lunes a las 10:00"],
  ["Domicilio", "Tu calle, número y colonia"],
  ["Estado", "Pendiente de confirmar"],
];

export function HowItWorks() {
  return (
    <Band tone="surface">
      <Split
        reverse
        aside={
          <View accessibilityLabel="Ejemplo de solicitud de cita" style={styles.slip}>
            <AppText variant="smallStrong" tone="muted">
              Así se ve una solicitud (ejemplo)
            </AppText>
            {slip.map(([name, value]) => (
              <View key={name} style={styles.slipRow}>
                <AppText variant="small" tone="muted">
                  {name}
                </AppText>
                <AppText variant="bodyStrong">{value}</AppText>
              </View>
            ))}
            <AppText variant="small" tone="muted">
              El pago se acuerda directamente con el prestador.
            </AppText>
          </View>
        }
      >
        <View style={styles.stack}>
          <Heading title="De la búsqueda a la cita" />
          {steps.map(([title, text], index) => (
            <View key={title} style={styles.step}>
              <View style={styles.stepNumber}>
                <AppText variant="bodyStrong" tone="onBrand">
                  {index + 1}
                </AppText>
              </View>
              <View style={styles.flex}>
                <AppText variant="cardTitle" level={3}>
                  {title}
                </AppText>
                <AppText tone="muted">{text}</AppText>
              </View>
            </View>
          ))}
        </View>
      </Split>
    </Band>
  );
}

const checks = [
  ["Identidad", "Identificación oficial por ambos lados y una selfie."],
  ["Domicilio", "Comprobante de domicilio y teléfono verificado."],
  ["Antecedentes", "Constancia de antecedentes."],
  ["Trabajos", "Al menos tres fotos de trabajos que ya hizo."],
  ["Revisión del equipo", "Una persona de OficioCita revisa todo antes de aprobar el perfil."],
];

export function Trust() {
  const { wide } = useResponsive();
  return (
    <Band>
      <Split
        aside={
          <Heading
            title="Qué significa «verificado»"
            text="Antes de atender clientes, cada prestador entrega estos datos. Sus documentos se guardan en privado y nunca se publican."
          />
        }
      >
        <Grid columns={wide ? 2 : 1}>
          {checks.map(([title, text]) => (
            <View key={title} style={styles.check}>
              <CheckIcon size={component.icon.lg} />
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{title}</AppText>
                <AppText tone="muted">{text}</AppText>
              </View>
            </View>
          ))}
        </Grid>
      </Split>
    </Band>
  );
}

const installBenefits = [
  ["Un toque para entrar", "Queda un ícono junto a tus otras apps."],
  ["Sin tienda de apps", "No descargas nada pesado ni ocupa casi espacio."],
  ["Siempre al día", "Se actualiza sola cada vez que la abres."],
];

export function InstallApp() {
  const { mode, install } = useInstallPrompt();
  const { desktop } = useResponsive();
  if (mode === "installed") return null;
  return (
    <Band tone="tint">
      <View style={styles.stack}>
        <Heading
          title="Ten OficioCita en tu teléfono"
          text="OficioCita es una PWA: una página web que se instala como app desde tu navegador."
        />
        <Grid columns={desktop ? 3 : 1}>
          {installBenefits.map(([title, text]) => (
            <View key={title}>
              <AppText variant="bodyStrong">{title}</AppText>
              <AppText tone="muted">{text}</AppText>
            </View>
          ))}
        </Grid>
        {mode === "prompt" ? (
          <Button onPress={install} style={desktop ? styles.action : undefined}>
            Instalar OficioCita
          </Button>
        ) : (
          <AppText variant="bodyStrong">
            {mode === "ios"
              ? "Para instalarla en iPhone: abre esta página en Safari, toca Compartir y elige «Agregar a pantalla de inicio»."
              : "Para instalarla: abre el menú de tu navegador y elige «Instalar app» o «Agregar a pantalla de inicio»."}
          </AppText>
        )}
      </View>
    </Band>
  );
}

export function ForProviders() {
  const { desktop } = useResponsive();
  return (
    <Band tone="brand">
      <View style={desktop ? styles.invite : styles.stack}>
        <View style={[styles.heading, desktop && styles.flex]}>
          <AppText variant="title" tone="onBrand" level={2}>
            ¿Trabajas un oficio?
          </AppText>
          <AppText tone="onBrand">
            Crea tu perfil, comprueba tu identidad y recibe solicitudes de cita de personas de
            Aguascalientes.
          </AppText>
        </View>
        <Button variant="surface" href="/registro-prestador" style={desktop ? styles.action : undefined}>
          Registrarme como prestador
        </Button>
      </View>
    </Band>
  );
}

function FooterLink({ href, children }: PropsWithChildren<{ href: Href }>) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="link" style={styles.footerLink}>
        <AppText variant="label" tone="brand">
          {children}
        </AppText>
      </Pressable>
    </Link>
  );
}

export function HomeFooter() {
  const { desktop } = useResponsive();
  return (
    <Band tone="surface" style={styles.footer}>
      <View {...({ role: "contentinfo" } as object)} style={desktop ? styles.invite : styles.heading}>
        <AppText variant="small" tone="muted" style={desktop ? styles.flex : undefined}>
          OficioCita. Oficios del hogar en el municipio de Aguascalientes, Ags.
        </AppText>
        <View style={styles.footerLinks}>
          <FooterLink href="/terminos">Términos y Condiciones</FooterLink>
          <FooterLink href="/privacidad">Aviso de Privacidad</FooterLink>
        </View>
      </View>
    </Band>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  inner: { width: "100%", maxWidth: component.page.maxWidth, alignSelf: "center" },
  stack: { gap: space.xl },
  split: { flexDirection: "row", gap: space.huge, alignItems: "flex-start" },
  splitReverse: { flexDirection: "row-reverse" },
  splitAside: { flex: 2, minWidth: 0 },
  splitMain: { flex: 3, minWidth: 0 },
  heading: { gap: space.xs },
  rows: { gap: space.xs },
  rankRow: {
    minHeight: 72,
    paddingVertical: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: color.border,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
  },
  rank: { width: space.xxl, textAlign: "center" },
  rating: { flexDirection: "row", alignItems: "center", gap: space.xxs },
  providerCard: { flex: 1 },
  pushDown: { marginTop: "auto" },
  providerHead: { flexDirection: "row", alignItems: "center", gap: space.sm },
  avatar: {
    width: component.touchTarget + space.xxs,
    height: component.touchTarget + space.xxs,
    borderRadius: radius.pill,
    backgroundColor: color.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.xs },
  chip: {
    minHeight: component.button.height,
    paddingHorizontal: space.lg,
    paddingVertical: space.xs,
    borderRadius: radius.action,
    backgroundColor: color.surface,
    justifyContent: "center",
  },
  slip: {
    padding: space.xl,
    gap: space.sm,
    borderRadius: radius.card,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: color.brand,
    backgroundColor: color.background,
  },
  slipRow: { gap: space.xxs / 2 },
  step: { flexDirection: "row", gap: space.md },
  stepNumber: {
    width: space.xxl,
    height: space.xxl,
    borderRadius: radius.pill,
    backgroundColor: color.brand,
    alignItems: "center",
    justifyContent: "center",
  },
  check: { flexDirection: "row", gap: space.sm },
  action: { alignSelf: "flex-start", minWidth: 280 },
  invite: { flexDirection: "row", alignItems: "center", gap: space.xxl },
  footer: { paddingVertical: space.xl },
  footerLinks: { flexDirection: "row", flexWrap: "wrap", columnGap: space.xl },
  footerLink: { minHeight: component.touchTarget, justifyContent: "center" },
});
