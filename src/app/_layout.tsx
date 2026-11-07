import { ClerkProvider } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { FontDisplay, useFonts } from "expo-font";
import { Stack } from "expo-router";
import { View } from "react-native";
import { AppFrame } from "@/components/app-frame";
import { AppSplash } from "@/components/app-splash";
import { color } from "@/constants/theme";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";

if (!publishableKey) {
  throw new Error(
    "Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY. Add your key to .env.local.\nRun: 1) clerk auth login  2) clerk link  3) clerk env pull — then restart the dev server.",
  );
}

const inter = [
  {
    fontFamily: "Inter",
    fontDefinitions: [
      { path: require("@/assets/fonts/Inter_400Regular.ttf"), weight: 400, display: FontDisplay.SWAP },
      { path: require("@/assets/fonts/Inter_500Medium.ttf"), weight: 500, display: FontDisplay.SWAP },
      { path: require("@/assets/fonts/Inter_600SemiBold.ttf"), weight: 600, display: FontDisplay.SWAP },
      { path: require("@/assets/fonts/Inter_700Bold.ttf"), weight: 700, display: FontDisplay.SWAP },
    ],
  },
];

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(inter);
  const reducedMotion = useReducedMotion();
  return (
    <ClerkProvider
      publishableKey={publishableKey}
      tokenCache={tokenCache}
      signInUrl="/iniciar-sesion"
      signUpUrl="/crear-cuenta"
      signInFallbackRedirectUrl="/continuar-acceso"
      signUpFallbackRedirectUrl="/continuar-acceso"
    >
      <View style={{ flex: 1 }}>
        <AppFrame>
          <Stack
            screenOptions={{
              headerShown: false,
              animation: reducedMotion ? "none" : "default",
              contentStyle: { backgroundColor: color.background },
            }}
          />
        </AppFrame>
        <AppSplash ready={fontsLoaded || !!fontError} />
      </View>
    </ClerkProvider>
  );
}
