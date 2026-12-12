import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../api/client';

interface Loaded<T> {
  fetcher: () => Promise<T>;
  version: number;
  data?: T;
  error?: string;
}

/**
 * Loads data whenever `fetcher` changes (memoise it with useCallback) or
 * `reload()` is called. `loading` is derived, so the effect only sets state
 * once the request settles.
 */
export function useResource<T>(fetcher: () => Promise<T>) {
  const [version, setVersion] = useState(0);
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null);

  useEffect(() => {
    let active = true;
    fetcher().then(
      (data) => active && setLoaded({ fetcher, version, data }),
      (err: unknown) =>
        active &&
        setLoaded({
          fetcher,
          version,
          error: err instanceof ApiError ? err.message : 'Something went wrong while loading',
        }),
    );
    return () => {
      active = false;
    };
  }, [fetcher, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = loaded?.fetcher === fetcher;

  return {
    data: current ? loaded.data : undefined,
    error: current ? loaded.error : undefined,
    loading: !current || loaded.version !== version,
    reload,
  };
}
