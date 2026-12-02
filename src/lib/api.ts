import { useAuth } from "@clerk/expo";
import { useCallback, useEffect, useRef } from "react";
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export type Profile = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  role: "cliente" | "prestador" | "admin";
  provider: { status: string; statusReason: string | null } | null;
};
export function useApi() {
  const { getToken, userId } = useAuth();
  // @clerk/expo crea getToken en cada render: depender de él relanza las cargas sin fin
  const tokenRef = useRef(getToken);
  useEffect(() => {
    tokenRef.current = getToken;
  });
  return useCallback(
    async <T = unknown>(path: string, init: RequestInit = {}): Promise<T> => {
      const base = process.env.EXPO_PUBLIC_API_URL;
      if (!base) throw new Error("Falta configurar la dirección de la API.");
      // Sin sesión se envía igual: el catálogo es público y el servidor responde 401 en lo privado
      // Sin red clerk-js no carga y getToken espera para siempre: se sigue sin token a los 3 s
      const token = await Promise.race([
        tokenRef.current().catch(() => null),
        new Promise<null>((resolve) => setTimeout(resolve, 3000, null)),
      ]);
      const headers = new Headers(init.headers);
      // FormData fija su propio Content-Type con boundary
      if (typeof init.body === "string") headers.set("Content-Type", "application/json");
      if (token) headers.set("Authorization", `Bearer ${token}`);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      let response: Response;
      try {
        response = await fetch(`${base.replace(/\/$/, "")}${path}`, {
          ...init,
          headers,
          signal: init.signal ?? controller.signal,
        });
      } catch {
        throw new ApiError(
          "No se pudo conectar con OficioCita. Comprueba tu conexión e intenta de nuevo.",
          0,
        );
      } finally {
        clearTimeout(timeout);
      }
      const body = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new ApiError(
          body.details?.length
            ? body.details
                .map(
                  (d: { path: string; message: string }) =>
                    `${d.path}: ${d.message}`,
                )
                .join("\n")
            : response.status === 429
              ? "Hicimos varias consultas seguidas. Espera un momento e inténtalo de nuevo."
              : response.status === 409
                ? (body.error ?? "La solicitud cambió de estado y ya no admite este borrador. Actualiza la página para cargar su estado actual.")
                : (body.error ?? "No se pudo completar la operación."),
          response.status,
        );
      return body as T;
    },
    // userId: al entrar o salir de la sesión, las pantallas vuelven a cargar
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId],
  );
}
function readableIssue(issue: { path: string; message: string }) {
  const labels: Record<string, string> = {
    legalFirstName: "nombre legal", legalLastName: "apellidos", birthDate: "fecha de nacimiento",
    idType: "tipo de identificación", idNumber: "número de identificación", address: "domicilio",
    city: "ciudad", postalCode: "código postal", emergencyContact: "contacto de emergencia",
    trades: "oficios", yearsExperience: "años de experiencia", bio: "descripción de tu experiencia",
    coverage: "zona de cobertura", rates: "tarifa", availability: "horario disponible",
    taxId: "RFC", references: "referencias", name: "nombre", relationship: "relación", phone: "teléfono",
  };
  const [root, index, child] = issue.path.split(".");
  const label = labels[child || root] || "este dato";
  const reason = /too small/i.test(issue.message) ? "es demasiado corto."
    : /too big/i.test(issue.message) ? "es demasiado largo."
      : /valid|format/i.test(issue.message) ? "no tiene un formato válido."
        : "revisa este dato e inténtalo de nuevo.";
  const reference = root === "references" && index ? `Referencia ${Number(index) + 1}: ` : "";
  return `${reference}${label}: ${reason}`;
}
