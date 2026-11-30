import Cookies from "js-cookie";
import api from "lib/useApi";
import { completeCollection } from "lib/completeCollection";
import { isAdvisorAction, isStaffAction } from "features/applications/stages";
import type { DataTableSort } from "components/ub/data/tables/DataTable";
import type { ApplicationFeeRequirement } from "features/applications/application-fee/applicationFeeRequirement";

export type NextActor = "all" | "advisor" | "staff";
export interface QueueRow {
  id: string;
  student_name: string;
  program_name: string;
  university_name: string;
  partner_name?: string | null;
  partner_id?: string | null;
  stage: string;
  status: string;
  updated_at: string;
  application_fee?: ApplicationFeeRequirement | null;
}
export interface QueueRequest {
  endpoint: string | null;
  params: Record<string, unknown>;
  limit: number;
  offset: number;
  sort?: DataTableSort | null;
  nextActor?: NextActor;
  /** Admin's API returns university names but has no university filter. */
  universityName?: string;
  partnerId?: string;
}
export interface QueuePage<T> { items: T[]; total: number; limit: number; offset: number }

const SORT_FIELDS = { student: "student_name", programme: "program_name", owner: "partner_name", status: "stage", updated: "updated_at" } as const;
export function sortApplicationQueue<T extends QueueRow>(rows: T[], sort?: DataTableSort | null): T[] {
  if (!sort || !(sort.key in SORT_FIELDS)) return rows;
  const field = SORT_FIELDS[sort.key as keyof typeof SORT_FIELDS];
  const direction = sort.direction === "desc" ? -1 : 1;
  return [...rows].sort((a, b) => {
    const left = a[field] ?? "", right = b[field] ?? "";
    const compared = field === "updated_at"
      ? (Date.parse(String(left)) || 0) - (Date.parse(String(right)) || 0)
      : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: "base" });
    return direction * compared || a.id.localeCompare(b.id);
  });
}

/** No unsupported API parameters. Whole-set transforms load every authorized
 * matching page first and fail closed on incomplete/changing data. The shared
 * collector caps at 200 pages (20,000 rows with this 100-row batch size). */
export async function loadApplicationQueue<T extends QueueRow>(request: QueueRequest, signal?: AbortSignal): Promise<QueuePage<T>> {
  if (!request.endpoint) return { items: [], total: 0, limit: request.limit, offset: request.offset };
  const token = Cookies.get("token");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const get = (limit: number, offset: number) => {
    if (signal?.aborted) return Promise.reject(new DOMException("Request cancelled", "AbortError"));
    return api.get<QueuePage<T>>(request.endpoint!, { params: { ...request.params, limit, offset }, headers, signal });
  };
  if (!request.sort && (!request.nextActor || request.nextActor === "all") && !request.universityName && !request.partnerId) {
    return (await get(request.limit, request.offset)).data;
  }
  let rows = await completeCollection<T>((page) => get(100, (page - 1) * 100));
  if (request.partnerId) rows = rows.filter((row) => row.partner_id === request.partnerId);
  if (request.universityName) {
    const university = request.universityName.trim().toLocaleLowerCase();
    rows = rows.filter((row) => row.university_name.trim().toLocaleLowerCase() === university);
  }
  if (request.nextActor === "advisor") rows = rows.filter((row) => isAdvisorAction(row.status));
  if (request.nextActor === "staff") rows = rows.filter((row) => isStaffAction(row.status));
  rows = sortApplicationQueue(rows, request.sort);
  return { items: rows.slice(request.offset, request.offset + request.limit), total: rows.length, limit: request.limit, offset: request.offset };
}
