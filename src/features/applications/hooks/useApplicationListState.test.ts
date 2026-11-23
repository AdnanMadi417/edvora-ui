import { act, renderHook } from "@testing-library/react";
import { useApplicationListState, readApplicationListState } from "./useApplicationListState";

jest.mock("next/navigation", () => ({ usePathname: () => window.location.pathname, useSearchParams: () => new URLSearchParams(window.location.search) }));
const stages = [{ id: "stage-1", name: "Commission", code: "PARTNER_COMMISSION_INVOICING" }];
beforeEach(() => window.history.replaceState(null, "", "/partner/applications"));

it("restores all list controls and page from a shared URL, resolving stage aliases", () => {
  window.history.replaceState(null, "", "?search=Amina&stage=commission&university=u1&status=s1&lifecycle=hold&page=3&sort=student&direction=desc");
  const { result } = renderHook(() => useApplicationListState(stages));
  expect(result.current).toMatchObject({ returnTo: window.location.pathname + window.location.search, searchTerm: "Amina", debouncedSearch: "Amina", selectedStages: "stage-1", selectedUniversity: "u1", selectedStageStatus: "s1", selectedLifecycle: "hold", currentPage: 3, sort: { key: "student", direction: "desc" } });
});

it("applies multiple filter callbacks without losing updates and preserves unrelated params", () => {
  window.history.replaceState(null, "", "?context=keep&page=3");
  const { result } = renderHook(() => useApplicationListState(stages));
  act(() => {
    result.current.setSelectedStages("stage-1");
    result.current.setSelectedUniversity("u2");
    result.current.setSelectedLifecycle("hold");
    result.current.setSelectedStageStatus("s2");
  });
  expect(result.current).toMatchObject({ currentPage: 1, selectedStages: "stage-1", selectedUniversity: "u2", selectedStageStatus: "s2", selectedLifecycle: "hold" });
  expect(new URLSearchParams(window.location.search).get("context")).toBe("keep");
  expect(new URLSearchParams(window.location.search).get("status")).toBe("s2");
});

it("restores browser-history changes and clears both controls and their URL", () => {
  const { result, rerender } = renderHook(() => useApplicationListState(stages));
  act(() => result.current.setSearchTerm("Amina"));
  expect(window.location.search).toContain("search=Amina");
  act(() => { window.history.replaceState(null, "", "?search=Sara&page=2&stage=commission"); rerender(); });
  expect(result.current.searchTerm).toBe("Sara");
  expect(result.current.currentPage).toBe(2);
  act(() => result.current.clearFilters());
  expect(window.location.search).toBe("");
  expect(result.current.searchTerm).toBe("");
});

it("rejects invalid pages and unsupported sort keys", () => {
  expect(readApplicationListState(new URLSearchParams("page=-2&sort=unknown&lifecycle=unknown"))).toMatchObject({ page: 1, sort: null, lifecycle: "active" });
  expect(readApplicationListState(new URLSearchParams("page=1.2"))).toMatchObject({ page: 1 });
});

it("persists next actor and resets pagination when the actor or global sort changes", () => {
  window.history.replaceState(null, "", "?page=3&next_actor=staff");
  const { result } = renderHook(() => useApplicationListState(stages));
  expect(result.current.selectedNextActor).toBe("staff");
  act(() => result.current.setSelectedNextActor("advisor"));
  expect(result.current.currentPage).toBe(1);
  expect(window.location.search).toContain("next_actor=advisor");
  act(() => { result.current.setCurrentPage(3); result.current.setSort({ key: "student", direction: "asc" }); });
  expect(result.current.currentPage).toBe(1);
});
