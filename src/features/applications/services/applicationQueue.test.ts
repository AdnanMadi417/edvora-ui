import api from "lib/useApi";
import { loadApplicationQueue, type QueueRow, type QueueRequest } from "./applicationQueue";

jest.mock("lib/useApi", () => ({ __esModule: true, default: { get: jest.fn() } }));
const get = api.get as jest.Mock;
const rows: QueueRow[] = Array.from({ length: 125 }, (_, index) => ({
  id: `app-${index}`, student_name: index === 124 ? "Aaron Last Page" : `Student ${index}`,
  program_name: "Program", university_name: index === 124 ? "Example University" : "Other University",
  stage: "Review", status: index === 124 ? "CORRECTION_REQUESTED" : "NEW_APPLICATION",
  updated_at: index === 124 ? "2025-01-01" : "2026-01-01",
}));
const request: QueueRequest = { endpoint: "/partners/p1/applications", params: { status: "active", include_members: true }, limit: 10, offset: 0 };
beforeEach(() => {
  get.mockReset();
  get.mockImplementation(async (_endpoint, config) => ({ data: { total: rows.length, items: rows.slice(config.params.offset, config.params.offset + config.params.limit) } }));
});

it("sorts every matching page before choosing the visible page", async () => {
  const page = await loadApplicationQueue({ ...request, sort: { key: "student", direction: "asc" } });
  expect(page.total).toBe(125);
  expect(page.items[0].student_name).toBe("Aaron Last Page");
  expect(page.items).toHaveLength(10);
  expect(get).toHaveBeenCalledTimes(2);
  expect(get.mock.calls[1][1].params).toEqual({ status: "active", include_members: true, limit: 100, offset: 100 });
});

it("finds actor matches beyond page one with exact filtered totals", async () => {
  const page = await loadApplicationQueue({ ...request, nextActor: "advisor" });
  expect(page.total).toBe(1);
  expect(page.items[0].id).toBe("app-124");
  expect(get.mock.calls[0][1].params).not.toHaveProperty("next_actor");
  expect(await loadApplicationQueue({ ...request, nextActor: "staff", offset: 120 })).toMatchObject({ total: 124, items: expect.any(Array) });
});

it("uses normal server pagination when no whole-set transform is requested", async () => {
  await loadApplicationQueue({ ...request, offset: 20 });
  expect(get).toHaveBeenCalledTimes(1);
  expect(get.mock.calls[0][1].params).toMatchObject({ limit: 10, offset: 20 });
});

it("filters admin university results across all pages without unsupported parameters", async () => {
  const page = await loadApplicationQueue({ ...request, endpoint: "/admin/applications", universityName: "Example University" });
  expect(page).toMatchObject({ total: 1, items: [expect.objectContaining({ id: "app-124" })] });
  expect(get.mock.calls[0][1].params).not.toHaveProperty("university_id");
});

it("fails rather than displaying partial totals when later pages fail or repeat", async () => {
  get.mockResolvedValueOnce({ data: { total: 125, items: rows.slice(0, 100) } }).mockRejectedValueOnce(new Error("Second page unavailable"));
  await expect(loadApplicationQueue({ ...request, nextActor: "advisor" })).rejects.toThrow("Second page unavailable");
  get.mockImplementation(async () => ({ data: { total: 125, items: rows.slice(0, 100) } }));
  await expect(loadApplicationQueue({ ...request, sort: { key: "student", direction: "asc" } })).rejects.toThrow("Repeated");
});

it("stops fetching when the caller cancels", async () => {
  const controller = new AbortController(); controller.abort();
  await expect(loadApplicationQueue({ ...request, sort: { key: "student", direction: "asc" } }, controller.signal)).rejects.toMatchObject({ name: "AbortError" });
  expect(get).not.toHaveBeenCalled();
});

it("fails explicitly at the collection bound instead of presenting a truncated queue", async () => {
  let batch = 0;
  get.mockImplementation(async () => ({ data: { total: 20001, items: Array.from({ length: 100 }, () => ({ ...rows[0], id: `bounded-${batch++}` })) } }));
  await expect(loadApplicationQueue({ ...request, sort: { key: "student", direction: "asc" } })).rejects.toThrow("too large");
  expect(get).toHaveBeenCalledTimes(200);
});
