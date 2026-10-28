import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { AuthShell, Field, Notice, s } from "@/components/auth-ui";
export default function Search() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(q || "");
  const categories = ["Electricista", "Plomería", "Carpintería", "Limpieza"];
  return (
    <AuthShell title="Buscar servicios">
      <Field
        label="¿Qué servicio necesitas?"
        value={query}
        onChangeText={setQuery}
      />
      {categories
        .filter((c) =>
          c.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
        )
        .map((c) => (
          <Text key={c} style={s.notice}>
            {c}
          </Text>
        ))}
      <Notice message="El catálogo de profesionales se habilitará cuando existan prestadores verificados." />
    </AuthShell>
  );
}
