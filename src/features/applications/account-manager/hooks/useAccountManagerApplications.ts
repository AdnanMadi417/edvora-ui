import { useApplicationQueue } from "features/applications/hooks/useApplicationQueue";
import type { NextActor } from "features/applications/services/applicationQueue";
import type { DataTableSort } from "components/ub/data/tables/DataTable";

export type AccountManagerApplication = {
  id: string;
  updated_at: string;
  partner_id: string;
  partner_name: string;
  program_name: string;
  university_name: string;
  student_name: string;
  student_email: string;
  passport_number?: string;
  student_photo_file_key?: string;
  student_photo_file_url?: string;
  stage: string;
  status: string;
  next_action: string;
  lifecycle_status: "active" | "hold" | "cancel";
  new_notifications_count: number;
};

export type AccountManagerApplicationsResponse = {
  total: number;
  limit: number;
  offset: number;
  items: AccountManagerApplication[];
};

export type UseAccountManagerApplicationsParams = {
  sort?: DataTableSort | null;
  next_actor?: NextActor;
  limit?: number;
  offset?: number;
  status?: "active" | "hold" | "cancel" | "all";
  partner_id?: string;
  stage_id?: string;
  stage_status_id?: string;
  search?: string;
  university_id?: string;
};

export function useAccountManagerApplications({ limit = 20, offset = 0, status = "active", partner_id, stage_id, stage_status_id, search, university_id, sort, next_actor }: UseAccountManagerApplicationsParams = {}) {
  return useApplicationQueue<AccountManagerApplication>({
    endpoint: "/account-managers/applications", limit, offset, sort, nextActor: next_actor,

    params: { status,
      ...(stage_id ? { stage_id } : {}),
      ...(stage_status_id ? { stage_status_id } : {}),
      ...(search ? { search } : {}),
      ...(university_id ? { university_id } : {}),
      ...(partner_id ? { partner_id } : {}),
    },
  });
}
