"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadApplicationQueue, type QueuePage, type QueueRequest, type QueueRow } from "features/applications/services/applicationQueue";
import { parseApiError } from "utils/parseApiError";

/** Shared request lifecycle; role wrappers retain their existing public APIs. */
export function useApplicationQueue<T extends QueueRow>(query: QueueRequest) {
  const key = JSON.stringify(query);
  const [state, setState] = useState<{ key: string; data?: QueuePage<T>; loading: boolean; error?: string }>({ key: "", loading: false });
  const newest = useRef(0);
  const active = useRef<AbortController>();
  const refetch = useCallback(async () => {
    const request = ++newest.current;
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    const current: QueueRequest = JSON.parse(key);
    if (!current.endpoint) { setState({ key, loading: false }); return; }
    setState({ key, loading: true });
    try {
      const data = await loadApplicationQueue<T>(current, controller.signal);
      if (request === newest.current && !controller.signal.aborted) setState({ key, data, loading: false });
    } catch (error: unknown) {
      if (request === newest.current && !controller.signal.aborted) {
        setState({ key, loading: false, error: parseApiError(error, "Applications couldn't load. Try again.") });
      }
    }
  }, [key]);
  const cancel = useCallback(() => { newest.current++; active.current?.abort(); }, []);
  useEffect(() => {
    void refetch();
    return cancel;
  }, [refetch, cancel]);
  const data = state.key === key ? state.data : undefined;
  return {
    items: data?.items ?? [], total: data?.total ?? 0,
    limit: query.limit, offset: query.offset,
    loading: !!query.endpoint && (state.key !== key || state.loading),
    error: state.key === key ? state.error ?? null : null,
    refetch,
  };
}
