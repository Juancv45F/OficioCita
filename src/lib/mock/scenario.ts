/** Estado forzado del mock; se elige en la ruta /estados y dura hasta recargar. */
export type MockScenario =
  | "normal"
  | "sin-resultados"
  | "error"
  | "sin-conexion"
  | "horario-ocupado";

let scenario: MockScenario = "normal";

export const getMockScenario = () => scenario;

export function setMockScenario(next: MockScenario) {
  scenario = next;
}
