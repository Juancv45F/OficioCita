import { useAuth, useClerk } from "@clerk/expo";
import { Redirect, Stack } from "expo-router";
import { ActivityIndicator } from "react-native";
import { ErrorState } from "@/components/ui/primitives";
import { ApiError } from "@/lib/api";
export default function AuthLayout() {
  const { isLoaded, isSignedIn } = useAuth();
  // Sin red clerk-js no carga: se avisa en lugar de cargar para siempre
  if (useClerk().status === "error")
    return (
      <ErrorState
        error={new ApiError("Necesitas conexión para iniciar sesión o crear tu cuenta.", 0)}
        onRetry={() => globalThis.location?.reload()}
      />
    );
  if (!isLoaded) return <ActivityIndicator />;
  if (isSignedIn) return <Redirect href="/continuar-acceso" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
