import { useClerk } from "@clerk/expo";
import { useEffect, useState } from "react";
import { AuthShell, NavLink, Notice } from "@/components/auth-ui";
export default function SsoCallback() {
  const clerk = useClerk();
  const [error, setError] = useState("");
  useEffect(() => {
    void clerk
      .handleRedirectCallback({
        signInUrl: "/iniciar-sesion",
        signUpUrl: "/crear-cuenta",
        secondFactorUrl: "/iniciar-sesion",
        continueSignUpUrl: "/continuar-registro",
        signInFallbackRedirectUrl: "/continuar-acceso",
        signUpFallbackRedirectUrl: "/continuar-acceso",
        unsafeMetadata: {
          requestedRole: sessionStorage.getItem("oficiocita.requestedRole") ?? "cliente",
        },
      })
      .catch(() =>
        setError(
          "No se pudo completar el acceso con Google. Vuelve a intentarlo.",
        ),
      );
  }, [clerk]);
  return (
    <AuthShell title="Conectando tu cuenta">
      <Notice
        message={error || "Estamos comprobando tu acceso…"}
        error={!!error}
      />
      {!!error && (
        <NavLink href="/(auth)/iniciar-sesion">Volver a iniciar sesión</NavLink>
      )}
    </AuthShell>
  );
}
