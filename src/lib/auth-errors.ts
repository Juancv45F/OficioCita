import { isClerkAPIResponseError } from "@clerk/expo";
export function authError(
  error: unknown,
  fallback = "No se pudo completar la operación. Inténtalo de nuevo.",
) {
  if (error && typeof error === "object" && "cause" in error && error.cause)
    return authError(error.cause, fallback);
  if (isClerkAPIResponseError(error)) {
    const code = error.errors[0]?.code;
    if (["form_password_incorrect", "form_identifier_not_found"].includes(code))
      return "Correo o contraseña incorrectos.";
    if (code === "form_code_incorrect") return "El código no es correcto.";
    if (code === "verification_expired")
      return "El código venció. Solicita uno nuevo.";
    if (code === "form_password_pwned")
      return "Esta contraseña aparece en filtraciones. Elige otra.";
    if (code === "form_identifier_exists")
      return "No pudimos crear la cuenta. Prueba iniciar sesión o recuperar tu contraseña.";
    if (error.status === 429)
      return "Demasiados intentos. Espera unos minutos.";
  }
  if (error && typeof error === "object" && "code" in error) {
    const code = String(error.code);
    if (code === "form_code_incorrect") return "El código no es correcto.";
    if (
      code === "form_password_incorrect" ||
      code === "form_identifier_not_found"
    )
      return "Correo o contraseña incorrectos.";
    if (code.includes("rate_limit") || code.includes("too_many"))
      return "Demasiados intentos. Espera unos minutos.";
  }
  return fallback;
}
