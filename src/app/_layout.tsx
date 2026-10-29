import { ClerkProvider } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { Stack } from "expo-router";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";

if (!publishableKey) {
  throw new Error(
    "Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY. Add your key to .env.local.\nRun: 1) clerk auth login  2) clerk link  3) clerk env pull — then restart the dev server.",
  );
}

export default function RootLayout() {
  return (
    <ClerkProvider
      publishableKey={publishableKey}
      tokenCache={tokenCache}
      signInUrl="/iniciar-sesion"
      signUpUrl="/crear-cuenta"
      signInFallbackRedirectUrl="/continuar-acceso"
      signUpFallbackRedirectUrl="/continuar-acceso"
    >
      <Stack screenOptions={{ headerShown: false }}>
        {/* Configura la pantalla index para que no muestre la cabecera por defecto */}
        <Stack.Screen name="index" options={{ headerShown: false }} />
      </Stack>
    </ClerkProvider>
  );
}
