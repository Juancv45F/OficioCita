import { useAuth } from "@clerk/expo";
import { Redirect, Stack } from "expo-router";
import { ActivityIndicator } from "react-native";
export default function AuthLayout() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <ActivityIndicator />;
  if (isSignedIn) return <Redirect href="/continuar-acceso" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
