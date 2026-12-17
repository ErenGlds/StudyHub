import { useCallback, useEffect, useState } from "react";
import { request } from "../api/request.js";

export function useFetch(path) {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const key = `${path ?? ""}#${reloadKey}`;

  useEffect(() => {
    if (!path) {
      return undefined;
    }

    const controller = new AbortController();

    request(path, { signal: controller.signal })
      .then((data) => setResult({ key, data, error: null }))
      .catch((error) => {
        if (error.name === "AbortError") {
          return;
        }
        setResult({ key, data: null, error });
      });

    return () => controller.abort();
  }, [path, key]);

  const reload = useCallback(() => setReloadKey((value) => value + 1), []);
  const loading = Boolean(path) && result.key !== key;

  return {
    data: loading ? null : result.data,
    error: loading ? null : result.error,
    loading,
    reload,
  };
}
