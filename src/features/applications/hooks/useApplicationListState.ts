"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { DataTableSort } from "components/ub/data/tables/DataTable";
import { stageFromParam, type LifecycleParam } from "./useStageParam";
import type { NextActor } from "features/applications/services/applicationQueue";

type Stage = { id: string; name: string; code?: string | null };
type ListState = {
  page: number;
  search: string;
  university: string;
  stage: string | null;
  status: string;
  lifecycle: LifecycleParam;
  nextActor: NextActor;
  /** Application fee status filter (application_fee_status). */
  fee: FeeFilter;
  sort: DataTableSort | null;
};
export type FeeFilter = "all" | "to_pay" | "receipt_under_review" | "receipt_rejected" | "paid";
const FEE_FILTERS: FeeFilter[] = ["to_pay", "receipt_under_review", "receipt_rejected", "paid"];
const SORT_KEYS = ["student", "programme", "owner", "status", "updated"];
const QUERY_KEYS = ["page", "search", "university", "stage", "status", "lifecycle", "sort", "direction", "next_actor", "application_fee_status"];

export function readApplicationListState(params: URLSearchParams): ListState {
  const page = Number(params.get("page"));
  const lifecycle = params.get("lifecycle");
  const key = params.get("sort");
  const actor = params.get("next_actor");
  const fee = params.get("application_fee_status") as FeeFilter | null;
  return {
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    search: params.get("search") ?? "",
    university: params.get("university") || "all",
    stage: params.get("stage") || null,
    status: params.get("status") || "all",
    lifecycle: lifecycle === "hold" || lifecycle === "cancel" || lifecycle === "all" ? lifecycle : "active",
    sort: key && SORT_KEYS.includes(key) ? { key, direction: params.get("direction") === "desc" ? "desc" : "asc" } : null,
    nextActor: actor === "advisor" || actor === "staff" ? actor : "all",
    fee: fee && FEE_FILTERS.includes(fee) ? fee : "all",
  };
}

/** One URL-backed list contract for all three application roles. Native history
 * integrates with Next navigation and preserves unrelated query parameters.
 * Writes happen in event handlers, so multiple filter changes cannot overwrite
 * one another, and browser back/forward can restore the complete view. */
export function useApplicationListState(stages: Stage[]) {
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.toString();
  const [state, setState] = useState(() => readApplicationListState(new URLSearchParams(query)));
  const latest = useRef(state);
  const written = useRef(query);
  const [debouncedSearch, setDebouncedSearch] = useState(state.search);

  useEffect(() => {
    if (query === written.current) return;
    written.current = query;
    const next = readApplicationListState(new URLSearchParams(query));
    latest.current = next;
    setState(next);
    setDebouncedSearch(next.search);
  }, [query]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(state.search), 400);
    return () => window.clearTimeout(timer);
  }, [state.search]);

  const update = useCallback((patch: Partial<ListState>) => {
    const next = { ...latest.current, ...patch };
    latest.current = next;
    setState(next);
    const url = new URL(window.location.href);
    QUERY_KEYS.forEach((key) => url.searchParams.delete(key));
    if (next.page > 1) url.searchParams.set("page", String(next.page));
    if (next.search) url.searchParams.set("search", next.search);
    if (next.university !== "all") url.searchParams.set("university", next.university);
    if (next.stage) url.searchParams.set("stage", next.stage);
    if (next.status !== "all") url.searchParams.set("status", next.status);
    if (next.lifecycle !== "active") url.searchParams.set("lifecycle", next.lifecycle);
    if (next.nextActor !== "all") url.searchParams.set("next_actor", next.nextActor);
    if (next.fee !== "all") url.searchParams.set("application_fee_status", next.fee);
    if (next.sort) {
      url.searchParams.set("sort", next.sort.key);
      url.searchParams.set("direction", next.sort.direction);
    }
    written.current = url.searchParams.toString();
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  return {
    returnTo: `${pathname}${query ? `?${query}` : ""}`,
    currentPage: state.page,
    setCurrentPage: (page: number) => update({ page }),
    searchTerm: state.search,
    setSearchTerm: (search: string) => update({ search, page: 1 }),
    debouncedSearch,
    selectedUniversity: state.university,
    setSelectedUniversity: (university: string) => update({ university, page: 1 }),
    selectedStages: state.stage ? stageFromParam(stages, state.stage)?.id ?? null : null,
    setSelectedStages: (stage: string | null) => update({ stage, status: "all", page: 1 }),
    selectedStageStatus: state.status,
    setSelectedStageStatus: (status: string) => update({ status, page: 1 }),
    selectedLifecycle: state.lifecycle,
    setSelectedLifecycle: (lifecycle: LifecycleParam) => update({ lifecycle, page: 1 }),
    selectedNextActor: state.nextActor,
    setSelectedNextActor: (nextActor: NextActor) => update({ nextActor, page: 1 }),
    selectedApplicationFee: state.fee,
    setSelectedApplicationFee: (fee: string) => update({ fee: FEE_FILTERS.includes(fee as FeeFilter) ? (fee as FeeFilter) : "all", page: 1 }),
    sort: state.sort,
    setSort: (sort: DataTableSort | null) => update({ sort, page: 1 }),
    clearFilters: () => update({ page: 1, search: "", university: "all", stage: null, status: "all", lifecycle: "active", sort: null, nextActor: "all", fee: "all" }),
  };
}
