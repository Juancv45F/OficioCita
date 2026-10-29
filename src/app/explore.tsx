import { useAuth } from "@clerk/expo";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import { AuthShell, colors, Field, NavLink, Notice, s } from "@/components/auth-ui";
import { useApi } from "@/lib/api";
import { type CatalogProvider, formatRate } from "@/lib/catalog";

export default function Search() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  const { isLoaded, isSignedIn } = useAuth();
  const api = useApi();
  const [query, setQuery] = useState(q || "");
  const [providers, setProviders] = useState<CatalogProvider[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let active = true;
    // Espera a que el usuario deje de escribir antes de consultar
    const timer = setTimeout(() => {
      api<CatalogProvider[]>(`/catalog/providers?q=${encodeURIComponent(query.trim())}`)
        .then((list) => {
          if (!active) return;
          setProviders(list);
          setError("");
        })
        .catch((e) => {
          if (active) setError(e instanceof Error ? e.message : "No se pudo cargar el catálogo.");
        });
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [api, isLoaded, isSignedIn, query]);

  return (
    <AuthShell title="Buscar servicios" subtitle="Prestadores verificados por OficioCita.">
      <Field
        label="¿Qué servicio necesitas?"
        value={query}
        onChangeText={setQuery}
        placeholder="Electricista, plomería, tu ciudad…"
      />
      {isLoaded && !isSignedIn && (
        <>
          <Notice message="Inicia sesión para ver a los prestadores y agendar citas." />
          <NavLink href="/(auth)/iniciar-sesion">Iniciar sesión</NavLink>
        </>
      )}
      <Notice message={error} error />
      {isSignedIn && !providers && !error && (
        <ActivityIndicator accessibilityLabel="Cargando prestadores" />
      )}
      {providers?.length === 0 && (
        <Notice message="No encontramos prestadores verificados para tu búsqueda. Prueba con otro oficio o ciudad." />
      )}
      {providers?.map((p) => (
        <Pressable
          key={p.id}
          accessibilityRole="button"
          accessibilityLabel={`Ver perfil de ${p.name}`}
          onPress={() => router.push({ pathname: "/prestador/[id]", params: { id: p.id } })}
          style={({ pressed }) => [
            {
              flexDirection: "row",
              gap: 12,
              padding: 14,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: "center",
            },
            pressed && { opacity: 0.8 },
          ]}
        >
          {p.avatarUrl ? (
            <Image source={{ uri: p.avatarUrl }} style={{ width: 52, height: 52, borderRadius: 26 }} />
          ) : (
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: colors.tint,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: colors.brand, fontWeight: "700", fontSize: 20 }}>
                {p.name.charAt(0) || "?"}
              </Text>
            </View>
          )}
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[s.label, { fontWeight: "700" }]}>{p.name}</Text>
            <Text style={s.description}>{p.trades.join(" · ")}</Text>
            <Text style={[s.description, { fontSize: 14 }]}>
              {[p.city, p.yearsExperience != null && `${p.yearsExperience} años de experiencia`, formatRate(p.rates)]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </View>
        </Pressable>
      ))}
    </AuthShell>
  );
}
