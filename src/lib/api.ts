import { useAuth } from "@clerk/expo";
import { useCallback } from "react";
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
  const { getToken } = useAuth();
  return useCallback(
    async <T = unknown>(path: string, init: RequestInit = {}): Promise<T> => {
      const base = process.env.EXPO_PUBLIC_API_URL;
      if (!base) throw new Error("Falta configurar la dirección de la API.");
      const token = await getToken();
      if (!token) throw new ApiError("Inicia sesión para continuar.", 401);
      const headers = new Headers(init.headers);
      headers.set("Content-Type", "application/json");
      headers.set("Authorization", `Bearer ${token}`);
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
            : (body.error ?? "No se pudo completar la operación."),
          response.status,
        );
      return body as T;
    },
    [getToken],
  );
}
