"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useToast } from "components/ub/feedback/notifications/ToastContext";
import { focusRing } from "components/ub/recipes";
import { getDocumentDownloadUrl } from "services/documentService";
import { parseApiError } from "utils/parseApiError";
import { useFeeStrings } from "features/universities/application-fee/strings";
import ApplicationFeeCard from "./ApplicationFeeCard";
import FeeReceiptReviewDrawer from "./FeeReceiptReviewDrawer";
import FeeReceiptUploadDialog from "./FeeReceiptUploadDialog";
import { feeDisplayStatus, type ApplicationFeeRequirement, type FeeViewer } from "./applicationFeeRequirement";
import { useApplicationFeeActions } from "./useApplicationFeeActions";

export const FEE_CARD_ID = "application-fee";
/** `?focus=application-fee` opens the application on the fee card (review queue rows). */
export const FEE_FOCUS_PARAM = "focus";

export interface ApplicationFeePanelProps {
  applicationId: string;
  fee: ApplicationFeeRequirement | null | undefined;
  viewer: FeeViewer;
  /** Refetch the application after an upload or a review. */
  onChanged?: () => void;
  /** Under the review drawer's title. */
  studentName?: string | null;
}

/** The fee card on the Summary tab, with the Advisor's upload dialog and the reviewer's drawer. */
export default function ApplicationFeePanel({ applicationId, fee, viewer, onChanged, studentName }: ApplicationFeePanelProps) {
  const s = useFeeStrings();
  const { showToast } = useToast();
  const { uploadReceipt, reviewReceipt, uploading, reviewing } = useApplicationFeeActions(applicationId);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const focus = useSearchParams().get(FEE_FOCUS_PARAM);
  const ref = useRef<HTMLDivElement>(null);
  const shown = feeDisplayStatus(fee) !== "not_required";

  useEffect(() => {
    if (focus !== FEE_CARD_ID || !shown || !ref.current) return;
    ref.current.scrollIntoView({ block: "start", behavior: "smooth" });
    ref.current.focus({ preventScroll: true });
  }, [focus, shown]);

  if (!shown) return null;

  const receiptUrl = async () => {
    const receipt = fee?.receipt;
    if (!receipt) return null;
    return receipt.file_key ? await getDocumentDownloadUrl(receipt.file_key) : receipt.file_url;
  };

  const viewReceipt = async () => {
    try {
      const url = await receiptUrl();
      if (url) window.open(url, "_blank", "noopener");
    } catch {
      showToast(s.flow.drawer.noPreview, "error");
    }
  };

  const openReview = async () => {
    setError(null);
    setPreviewUrl(null);
    setReviewOpen(true);
    try {
      setPreviewUrl(await receiptUrl());
    } catch {
      setPreviewUrl(null);
    }
  };

  const review = async (decision: "approved" | "rejected", reason?: string) => {
    try {
      await reviewReceipt(decision, reason);
      setReviewOpen(false);
      showToast(decision === "approved" ? s.flow.drawer.approved : s.flow.drawer.rejected, "success");
      onChanged?.();
    } catch (e) {
      setError(parseApiError(e, s.flow.drawer.failed));
    }
  };

  return (
    <div ref={ref} tabIndex={-1} className={`scroll-mt-24 rounded-ub-lg ${focusRing}`}>
      <ApplicationFeeCard
        id={FEE_CARD_ID}
        fee={fee}
        viewer={viewer}
        onUpload={() => {
          setError(null);
          setUploadOpen(true);
        }}
        onReview={openReview}
        onViewReceipt={viewReceipt}
      />
      {viewer === "staff" && (
        <FeeReceiptReviewDrawer
          open={reviewOpen}
          onClose={() => setReviewOpen(false)}
          fee={fee}
          studentName={studentName}
          previewUrl={previewUrl}
          submitting={reviewing}
          error={error}
          onApprove={() => review("approved")}
          onReject={(reason) => review("rejected", reason)}
        />
      )}
      {viewer === "advisor" && (
        <FeeReceiptUploadDialog
          open={uploadOpen}
          onClose={() => setUploadOpen(false)}
          fee={fee}
          submitting={uploading}
          error={error}
          onSubmit={async (upload) => {
            try {
              await uploadReceipt(upload);
              setUploadOpen(false);
              showToast(s.flow.dialog.success, "success");
              onChanged?.();
            } catch (e) {
              setError(parseApiError(e, s.flow.dialog.failed));
            }
          }}
        />
      )}
    </div>
  );
}
