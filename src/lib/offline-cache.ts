// Sin imports con alias: scripts/offline-cache.test.cjs lo carga directo con Node
export type KeyValueStore = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

type CachedProvider = { id: string };
const PROVIDERS_KEY = "oficiocita:catalog:providers";

/** Status 0 = sin red (ApiError de api.ts); otros errores del servidor no usan copia local. */
const offline = (error: unknown) => (error as { status?: number })?.status === 0;

/** Network-First: guarda cada respuesta y, sin conexión, devuelve la última copia guardada. */
export async function networkFirst<T>(
  store: KeyValueStore,
  key: string,
  load: () => Promise<T>,
): Promise<T> {
  try {
    const data = await load();
    await store.setItem(`oficiocita:${key}`, JSON.stringify(data)).catch(() => undefined);
    return data;
  } catch (error) {
    if (!offline(error)) throw error;
    const saved = await store.getItem(`oficiocita:${key}`).catch(() => null);
    if (saved === null) throw error;
    return JSON.parse(saved) as T;
  }
}

/** Directorio local por id (nombre, oficio, zona, valoración, descripción…) para abrir perfiles sin red. */
export async function rememberProviders<T extends CachedProvider>(store: KeyValueStore, items: T[]) {
  const all = await cachedProviders<T>(store);
  for (const item of items) all[item.id] = item;
  await store.setItem(PROVIDERS_KEY, JSON.stringify(all)).catch(() => undefined);
}

export async function cachedProviders<T extends CachedProvider>(store: KeyValueStore) {
  const saved = await store.getItem(PROVIDERS_KEY).catch(() => null);
  return (saved ? JSON.parse(saved) : {}) as Record<string, T>;
}

/** Sin red: primero la misma consulta guardada; si no existe, el directorio local completo. */
export async function offlineFallback<T>(
  store: KeyValueStore,
  key: string,
  load: () => Promise<T>,
  fallback: () => Promise<T | undefined>,
) {
  try {
    return await networkFirst(store, key, load);
  } catch (error) {
    if (!offline(error)) throw error;
    const data = await fallback();
    if (data === undefined) throw error;
    return data;
  }
}
