import { useCallback, useEffect, useState } from "react";

type Result<T> = { load: () => Promise<T>; data: T | null; error: unknown };

/**
 * Carga asíncrona con recarga. `load` debe venir de useCallback: cuando cambia,
 * el recurso vuelve a "cargando"; reload() conserva lo que ya se ve en pantalla.
 */
export function useResource<T>(load: () => Promise<T>) {
  const [result, setResult] = useState<Result<T> | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    load().then(
      (data) => {
        if (active) setResult({ load, data, error: null });
      },
      (error: unknown) => {
        if (active) setResult({ load, data: null, error });
      },
    );
    return () => {
      active = false;
    };
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  const current = result?.load === load ? result : null;
  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: !current,
    reload,
  };
}
