import { useState } from "react";
import api from "lib/useApi";
import { getPresignedUploads, uploadFilesToSpaces } from "services/uploadService";
import type { ApplicationFeeRequirement } from "./applicationFeeRequirement";

export interface ReceiptUpload {
  file: File;
  amountPaid: number;
  /** YYYY-MM-DD */
  paidAt: string;
  reference: string;
}

/**
 * POST /applications/{id}/application-fee/receipt (Advisor) and
 * POST /applications/{id}/application-fee/review (account manager or admin).
 * Both return the updated `application_fee`.
 */
export function useApplicationFeeActions(applicationId: string) {
  const [busy, setBusy] = useState<"upload" | "review" | null>(null);

  const uploadReceipt = async ({ file, amountPaid, paidAt, reference }: ReceiptUpload) => {
    setBusy("upload");
    try {
      const presigned = await getPresignedUploads([file], "documents");
      const [uploaded] = await uploadFilesToSpaces([file], presigned);
      if (!uploaded?.file_key) throw new Error("File upload failed");
      const { data } = await api.post<{ application_fee: ApplicationFeeRequirement }>(`/applications/${applicationId}/application-fee/receipt`, {
        file_key: uploaded.file_key,
        file_url: uploaded.public_url,
        file_name: file.name,
        amount_paid: amountPaid,
        paid_at: paidAt,
        payment_reference: reference.trim(),
      });
      return data.application_fee;
    } finally {
      setBusy(null);
    }
  };

  const reviewReceipt = async (decision: "approved" | "rejected", rejectionReason?: string) => {
    setBusy("review");
    try {
      const { data } = await api.post<{ application_fee: ApplicationFeeRequirement }>(`/applications/${applicationId}/application-fee/review`, {
        decision,
        rejection_reason: decision === "rejected" ? rejectionReason?.trim() : null,
      });
      return data.application_fee;
    } finally {
      setBusy(null);
    }
  };

  return { uploadReceipt, reviewReceipt, uploading: busy === "upload", reviewing: busy === "review" };
}
