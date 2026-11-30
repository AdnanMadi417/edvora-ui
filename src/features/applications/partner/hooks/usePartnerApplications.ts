import { useApplicationQueue } from "features/applications/hooks/useApplicationQueue";
import type { NextActor } from "features/applications/services/applicationQueue";
import type { DataTableSort } from "components/ub/data/tables/DataTable";

export type PartnerApplication = {
  id: string;
  updated_at: string;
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
  new_notifications_count: number;
  // Owning partner -- a member's on an agency's include_members list.
  partner_id?: string | null;
  partner_name?: string | null;
};

export type PartnerApplicationsResponse = {
  total: number;
  limit: number;
  offset: number;
  items: PartnerApplication[];
};

export type UsePartnerApplicationsParams = {
  sort?: DataTableSort | null;
  next_actor?: NextActor;
  /** to_pay · receipt_under_review · receipt_rejected · paid; "all" or missing sends nothing. */
  application_fee_status?: string;
  partnerId: string;
  limit?: number;
  offset?: number;
  status?: "active" | "hold" | "cancel" | "all";
  stage_id?: string;
  stage_status_id?: string;
  search?: string;
  university_id?: string;
  // Agency only: also list every member's applications. Ignored for other partners.
  include_members?: boolean;
};

export function usePartnerApplications({ partnerId, limit = 20, offset = 0, status = "active", stage_id, stage_status_id, search, university_id, include_members, sort, next_actor, application_fee_status }: UsePartnerApplicationsParams) {
  return useApplicationQueue<PartnerApplication>({
    endpoint: partnerId ? `/partners/${partnerId}/applications` : null, limit, offset, sort, nextActor: next_actor,

    params: { status,
      ...(application_fee_status && application_fee_status !== "all" ? { application_fee_status } : {}),
      ...(stage_id ? { stage_id } : {}),
      ...(stage_status_id ? { stage_status_id } : {}),
      ...(search ? { search } : {}),
      ...(university_id ? { university_id } : {}),
      ...(include_members ? { include_members } : {}),
    },
  });
}
