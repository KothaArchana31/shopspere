import { useEffect, useState } from 'react';
import { getErrorMessage } from '../utils/errors';

/**
 * Runs an async fetcher and tracks loading/error state.
 * The request re-runs whenever the values in `deps` change (or `reload()` is called),
 * and responses from outdated requests are ignored to avoid race conditions.
 */
export function useFetch(fetcher, deps) {
  const [reloadCount, setReloadCount] = useState(0);
  const requestKey = JSON.stringify([...deps, reloadCount]);
  const [result, setResult] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    let ignore = false;
    fetcher()
      .then((data) => {
        if (!ignore) setResult({ key: requestKey, data, error: null });
      })
      .catch((error) => {
        if (!ignore) setResult({ key: requestKey, data: null, error: getErrorMessage(error) });
      });
    return () => {
      ignore = true;
    };
    // The fetcher is recreated every render; requestKey captures everything it depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  const isCurrent = result.key === requestKey;
  return {
    data: result.data, // previous data stays visible while a new page loads
    error: isCurrent ? result.error : null,
    loading: !isCurrent,
    reload: () => setReloadCount((count) => count + 1),
  };
}
