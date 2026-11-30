import type { ApplicationFeeRequirement } from "features/applications/application-fee/applicationFeeRequirement";
import { useEffect, useState, useCallback } from "react";
import api from "lib/useApi";
import Cookies from "js-cookie";

export type AvailableAction = {
  status: string;
  next_action: string;
};

export type DocumentType = {
  id: string;
  type: string;
  code: string;
  description: string;
  is_init_app_doc: boolean;
  is_required_init_app_doc: boolean;
  is_required_for_init: boolean | null;
  is_required_for_current_upload: boolean;
  template_file_key?: string | null;
  template_file_url?: string | null;
};

export type StageStatus = {
  id: string;
  name: string;
  is_requires_reason: boolean;
  is_requires_document_selection: boolean;
  is_triggers_stage_advance: boolean;
};

export type PartnerAction = {
  target_status_id: string;
  target_status_code: string;
  label: string;
  is_requires_reason: boolean;
  is_requires_document_selection: boolean;
};

export type ArrivalDocument = {
  id: string;
  file_key: string;
  file_url: string;
  status: string;
  approve_notes: string | null;
  created_at: string;
  document_type_id: string | null;
  document_type: string;
};

export type ApplicationActionsResponse = {
  id: string;
  stage: string;
  status: string;
  status_code: string;
  is_draft: boolean;
  is_arrival_extra_docs_required?: boolean;
  is_application_form_required?: boolean;
  is_application_form_2_required?: boolean;
  is_health_declaration_form_required?: boolean;
  is_signed_offer_letter_required?: boolean;
  is_english_form_required?: boolean;
  correction_reason: string | null;
  /** Backend-computed: whether PATCH .../correction-request would currently
   *  succeed for this user — drives the edit action, don't re-derive it. */
  can_update_correction_request?: boolean;
  next_action: string;
  available_actions: AvailableAction[];
  document_types: DocumentType[];
  manager_allowed_next_statuses: StageStatus[];
  /** Read by the Update status options: requirements.ts disables moves the fee blocks. */
  application_fee?: ApplicationFeeRequirement | null;
  partner_actions: PartnerAction[];
  arrival_documents?: ArrivalDocument[];
};

type HookReturn = {
  actions: ApplicationActionsResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

export const useApplicationActions = (applicationId?: string): HookReturn => {
  const [actions, setActions] = useState<ApplicationActionsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchActions = useCallback(async () => {
    if (!applicationId) return;

    try {
      setLoading(true);
      setError(null);
      const token = Cookies.get("token");
      const res = await api.get(`/applications/${applicationId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setActions(res.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    fetchActions();
  }, [fetchActions]);

  return { actions, loading, error, refetch: fetchActions };
};
