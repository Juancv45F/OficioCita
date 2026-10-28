import { useAuth } from "@clerk/expo";
import { Redirect } from "expo-router";
import { AuthShell, Notice } from "@/components/auth-ui";
export default function Appointments() {
  const { isLoaded, isSignedIn } = useAuth();
  if (isLoaded && !isSignedIn)
    return <Redirect href="/(auth)/iniciar-sesion" />;
  return (
    <AuthShell title="Mis citas">
      <Notice
        message={
          isLoaded
            ? "Tu cuenta está conectada. La gestión de citas todavía no está disponible."
            : "Comprobando tu acceso…"
        }
      />
    </AuthShell>
  );
}
