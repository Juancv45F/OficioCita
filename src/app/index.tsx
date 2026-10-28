import React, { useState, useEffect } from "react";
import { useAuth } from "@clerk/expo";
import { Link, router } from "expo-router";
import { colors, s } from "@/components/auth-ui";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Platform,
} from "react-native";
// Datos de prueba para los oficios
const OFICIOS = [
  { id: "1", nombre: "Electricista", icono: "⚡" },
  { id: "2", nombre: "Plomería", icono: "🔧" },
  { id: "3", nombre: "Carpintería", icono: "🪚" },
  { id: "4", nombre: "Limpieza", icono: "🧹" },
];

export default function HomeScreen() {
  const { isSignedIn } = useAuth();
  const [query, setQuery] = useState("");

  // Estado para guardar el evento de instalación
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    // Solo ejecutamos esto si estamos en la web
    if (Platform.OS !== "web") return;

    const handleBeforeInstallPrompt = (e: any) => {
      // Previene que aparezca el mini-mensaje nativo del navegador
      e.preventDefault();
      // Guarda el evento para que podamos lanzarlo cuando el usuario haga clic
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
    };
  }, []);

  const handleInstalarApp = async () => {
    if (!deferredPrompt) return;

    // Muestra el aviso de instalación real del navegador
    deferredPrompt.prompt();

    // Espera a ver qué responde el usuario
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      console.log("El usuario aceptó la instalación");
      setDeferredPrompt(null); // Oculta el botón una vez instalado
    }
  };

  return (
    <View style={styles.container}>
      {/* Encabezado */}
      <View style={styles.header}>
        <Text style={styles.title}>OficioCita</Text>
        <Text style={styles.subtitle}>Encuentra profesionales cerca de ti</Text>
        <View style={{ flexDirection: "row", gap: 20 }}>
          <Link
            href={isSignedIn ? "/perfil" : "/(auth)/iniciar-sesion"}
            style={s.link}
          >
            {isSignedIn ? "Mi perfil" : "Iniciar sesión"}
          </Link>
          {!isSignedIn && (
            <Link href="/(auth)/crear-cuenta" style={s.link}>
              Crear cuenta
            </Link>
          )}
        </View>
      </View>

      {/* Barra de búsqueda */}
      <TextInput
        accessibilityLabel="Buscar servicios"
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={() =>
          router.push({ pathname: "/explore", params: { q: query } })
        }
        style={styles.searchInput}
        placeholder="¿Qué servicio necesitas hoy?"
        placeholderTextColor="#999"
      />

      {/* Lista de Categorías */}
      <Text style={styles.sectionTitle}>Categorías populares</Text>
      <FlatList
        data={OFICIOS}
        numColumns={2}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: "/explore", params: { q: item.nombre } })
            }
            style={styles.card}
          >
            <Text style={styles.cardIcon}>{item.icono}</Text>
            <Text style={styles.cardTitle}>{item.nombre}</Text>
          </TouchableOpacity>
        )}
      />
      {deferredPrompt && (
        <TouchableOpacity
          accessibilityRole="button"
          onPress={handleInstalarApp}
        >
          <Text style={s.link}>Instalar OficioCita</Text>
        </TouchableOpacity>
      )}
      <View style={s.nav}>
        {(
          [
            ["Inicio", "/"],
            ["Buscar", "/explore"],
            ["Mis citas", "/mis-citas"],
            ["Perfil", "/perfil"],
          ] as const
        ).map(([label, href]) => (
          <Link key={href} href={href} style={s.link}>
            {label}
          </Link>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.brand,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginTop: 4,
  },
  searchInput: {
    backgroundColor: "#ffffff",
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#e1e4e8",
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 15,
  },
  row: {
    justifyContent: "space-between",
  },
  card: {
    backgroundColor: "#ffffff",
    width: "48%",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  cardIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: "#444",
  },
});
