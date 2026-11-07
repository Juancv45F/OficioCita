import { useAuth } from "@clerk/expo";
import { Redirect, usePathname } from "expo-router";
import { useEffect, type PropsWithChildren } from "react";
import { Platform } from "react-native";
import { USE_MOCKS } from "@/lib/data-client";
import { rememberReturnTo } from "@/lib/return-to";

/** Sin sesión lleva a iniciar sesión y guarda el destino. Los mocks no la exigen. */
export function RequireSession({ children }: PropsWithChildren) {
  const { isLoaded, isSignedIn } = useAuth();
  const path = usePathname();
  const blocked = !USE_MOCKS && isLoaded && !isSignedIn;

  useEffect(() => {
    if (!blocked) return;
    rememberReturnTo(
      Platform.OS === "web" ? `${window.location.pathname}${window.location.search}` : path,
    );
  }, [blocked, path]);

  if (blocked) return <Redirect href="/iniciar-sesion" />;
  return children;
}
