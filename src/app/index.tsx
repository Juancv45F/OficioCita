import { router } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import {
  AllTrades,
  Band,
  ForProviders,
  HomeFooter,
  HowItWorks,
  InstallApp,
  TopProviders,
  TopTrades,
  Trust,
} from "@/components/home-sections";
import { SearchBox } from "@/components/search-box";
import { AppText, Button } from "@/components/ui/primitives";
import { color, component, radius, space } from "@/constants/theme";
import { useResource } from "@/hooks/use-resource";
import { useResponsive } from "@/hooks/use-responsive";
import { useDataClient } from "@/lib/data-client";

export default function HomeScreen() {
  const client = useDataClient();
  const { desktop, wide } = useResponsive();
  const [query, setQuery] = useState("");
  const home = useResource(
    useCallback(async () => {
      const [top, providers, trades] = await Promise.all([
        client.listTopTrades(),
        client.listTopProviders(),
        client.listTrades(),
      ]);
      return { top, providers, trades: trades.items };
    }, [client]),
  );

  const search = (text = query.trim()) =>
    router.push({ pathname: "/explore", params: text ? { q: text } : {} });

  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={styles.flex}>
      <Band tone="brand" style={styles.hero}>
        <View style={wide ? styles.heroRow : styles.heroStack}>
          <View style={[styles.heroText, wide && styles.flex]}>
            <AppText variant={desktop ? "display" : "hero"} tone="onBrand" level={1}>
              Arregla tu casa en Aguascalientes
            </AppText>
            <AppText tone="onBrand">
              Plomeros, electricistas, carpinteros y más prestadores verificados. Compara opiniones
              y precios, y pide tu cita desde el teléfono.
            </AppText>
          </View>
          <View style={[styles.searchCard, wide && styles.flex]}>
            <SearchBox
              label="¿Qué necesitas arreglar?"
              placeholder="Ej. fuga de agua"
              value={query}
              onChangeText={setQuery}
              onSubmit={search}
            />
            <Button onPress={() => search()}>Buscar servicios</Button>
          </View>
        </View>
      </Band>
      <TopTrades resource={home} />
      {!home.error && <TopProviders data={home.data} />}
      {!home.error && <AllTrades data={home.data} />}
      <HowItWorks />
      <Trust />
      <InstallApp />
      <ForProviders />
      <HomeFooter />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  hero: { zIndex: 10 },
  heroRow: { flexDirection: "row", alignItems: "center", gap: space.huge },
  heroStack: { gap: space.xl },
  heroText: { gap: space.md },
  searchCard: {
    zIndex: 10,
    gap: space.md,
    padding: component.panel.padding,
    borderRadius: radius.card,
    backgroundColor: color.surface,
  },
});
