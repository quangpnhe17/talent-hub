import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const STORAGE_PREFIX = 'th:list-query:';

export function saveListSearch(routePath: string, queryString: string) {
  try {
    const key = `${STORAGE_PREFIX}${routePath}`;
    if (queryString) {
      sessionStorage.setItem(key, queryString.startsWith('?') ? queryString : `?${queryString}`);
    } else {
      sessionStorage.removeItem(key);
    }
  } catch {
    // ignore storage errors
  }
}

export function resolveListBackPath(targetPath: string): string {
  if (!targetPath || targetPath.includes('?')) return targetPath;
  try {
    const saved = sessionStorage.getItem(`${STORAGE_PREFIX}${targetPath}`);
    return saved ? `${targetPath}${saved}` : targetPath;
  } catch {
    return targetPath;
  }
}

export function useListQueryState<T extends Record<string, string>>(
  routePath: string,
  defaults: T,
  options?: { syncUrl?: boolean },
) {
  const syncUrl = options?.syncUrl ?? true;
  const [searchParams, setSearchParams] = useSearchParams();
  const [localState, setLocalState] = useState<T>(defaults);

  const values = useMemo(() => {
    if (!syncUrl) return localState;
    const next = { ...defaults };
    for (const key of Object.keys(defaults) as (keyof T)[]) {
      const val = searchParams.get(String(key));
      if (val !== null) {
        next[key] = val as T[keyof T];
      }
    }
    return next;
  }, [defaults, localState, searchParams, syncUrl]);

  useEffect(() => {
    if (!syncUrl) return;
    const qs = searchParams.toString();
    saveListSearch(routePath, qs);
  }, [routePath, searchParams, syncUrl]);

  const setValues = useCallback(
    (patch: Partial<T>) => {
      if (!syncUrl) {
        setLocalState((prev) => ({ ...prev, ...patch }));
        return;
      }
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(patch)) {
            const strVal = v ?? '';
            if (!strVal || strVal === defaults[k]) {
              next.delete(k);
            } else {
              next.set(k, strVal);
            }
          }
          saveListSearch(routePath, next.toString());
          return next;
        },
        { replace: true },
      );
    },
    [defaults, routePath, setSearchParams, syncUrl],
  );

  return [values, setValues] as const;
}
