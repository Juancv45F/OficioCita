import { useClerk } from "@clerk/expo";
import { AuthShell, Action, Notice } from "@/components/auth-ui";
export default function CompleteAccess() {
  const { signOut } = useClerk();
  return (
    <AuthShell title="Completa tu acceso">
      <Notice message="Tu cuenta requiere una comprobación adicional. Contacta al administrador de OficioCita para revisar la configuración de acceso." />
      <Action onPress={() => void signOut()}>Cerrar sesión</Action>
    </AuthShell>
  );
}
