import type { Profile, useApi } from "./api";

// The API owns roles and review status. A requested role only opts a client
// into the existing server-validated provider application; it never approves it.
export async function resolvePostAuth(
  api: ReturnType<typeof useApi>,
  requestedRole: string | null,
): Promise<"/registro-prestador" | "/perfil"> {
  let profile = await api<Profile>("/me");
  if (requestedRole === "prestador" && profile.role === "cliente") {
    await api("/me/become-provider", { method: "POST" });
    profile = await api<Profile>("/me");
  }
  return profile.role === "prestador" && profile.provider &&
    ["pendiente_documentos", "requiere_correcciones"].includes(profile.provider.status)
    ? "/registro-prestador"
    : "/perfil";
}
