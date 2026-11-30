import { useApplicationQueue } from "features/applications/hooks/useApplicationQueue";
import type { NextActor } from "features/applications/services/applicationQueue";
import type { DataTableSort } from "components/ub/data/tables/DataTable";

export type AdminApplication = {
  id: string;
  updated_at: string;
  partner_id: string;
  partner_name: string;
  account_manager_name: string;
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
  lifecycle_status: string;
};

export type AdminApplicationsResponse = {
  total: number;
  limit: number;
  offset: number;
  items: AdminApplication[];
};

export type UseAdminApplicationsParams = {
  sort?: DataTableSort | null;
  next_actor?: NextActor;
  /** to_pay · receipt_under_review · receipt_rejected · paid; "all" or missing sends nothing. */
  application_fee_status?: string;
  university_name?: string;
  limit?: number;
  offset?: number;
  status?: "active" | "hold" | "cancel" | "all";
  stage_id?: string;
  stage_status_id?: string;
  partner_id?: string;
  search?: string;
};


export function useAdminApplications({ limit = 20, offset = 0, status = "active", stage_id, stage_status_id, partner_id, search, university_name, sort, next_actor, application_fee_status }: UseAdminApplicationsParams = {}) {
  return useApplicationQueue<AdminApplication>({
    endpoint: "/admin/applications", limit, offset, sort, nextActor: next_actor,
    universityName: university_name, partnerId: partner_id,
    params: { status,
      ...(application_fee_status && application_fee_status !== "all" ? { application_fee_status } : {}),
      ...(stage_id ? { stage_id } : {}),
      ...(stage_status_id ? { stage_status_id } : {}),
      ...(search ? { search } : {}),

    },
  });
}
