import { Redirect } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SelectField } from "@/components/ui/pickers";
import { AppText, Button, Card, Page } from "@/components/ui/primitives";
import { space } from "@/constants/theme";
import { USE_MOCKS } from "@/lib/data-client";
import { getMockScenario, setMockScenario, type MockScenario } from "@/lib/mock/scenario";

const scenarios: { value: MockScenario; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "sin-resultados", label: "Sin resultados" },
  { value: "error", label: "Error de operación" },
  { value: "sin-conexion", label: "Sin conexión" },
  { value: "horario-ocupado", label: "Horario ocupado" },
];

/** Ruta sin enlaces en la navegación: fuerza un estado del mock para revisarlo. */
export default function StatesScreen() {
  const [scenario, setScenario] = useState(getMockScenario);
  if (!USE_MOCKS) return <Redirect href="/" />;
  return (
    <Page title="Estados de la app" subtitle="Elige un estado y recorre las pantallas.">
      <View style={styles.column}>
        <Card style={styles.card}>
          <SelectField
            label="Estado activo"
            value={scenario}
            options={scenarios}
            onChange={(value) => {
              setMockScenario(value as MockScenario);
              setScenario(value as MockScenario);
            }}
          />
          <AppText variant="small" tone="muted">
            Se mantiene hasta cambiarlo o recargar la página.
          </AppText>
          <Button href="/explore">Ir a Buscar</Button>
          <Button variant="secondary" href="/mis-citas">
            Ir a Mis citas
          </Button>
        </Card>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  column: { width: "100%", maxWidth: 520 },
  card: { gap: space.md },
});
