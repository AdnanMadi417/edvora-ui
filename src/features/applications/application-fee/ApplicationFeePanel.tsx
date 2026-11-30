"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useToast } from "components/ub/feedback/notifications/ToastContext";
import { focusRing } from "components/ub/recipes";
import { getDocumentDownloadUrl } from "services/documentService";
import { parseApiError } from "utils/parseApiError";
import { useFeeStrings } from "features/universities/application-fee/strings";
import ApplicationFeeCard from "./ApplicationFeeCard";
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
}

/** The fee card on the Summary tab, with the Advisor's upload dialog. */
export default function ApplicationFeePanel({ applicationId, fee, viewer, onChanged }: ApplicationFeePanelProps) {
  const s = useFeeStrings();
  const { showToast } = useToast();
  const { uploadReceipt, uploading } = useApplicationFeeActions(applicationId);
  const [uploadOpen, setUploadOpen] = useState(false);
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

  const viewReceipt = async () => {
    const receipt = fee?.receipt;
    if (!receipt) return;
    try {
      const url = receipt.file_key ? await getDocumentDownloadUrl(receipt.file_key) : receipt.file_url;
      if (url) window.open(url, "_blank", "noopener");
    } catch {
      showToast(s.flow.drawer.noPreview, "error");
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
        onViewReceipt={viewReceipt}
      />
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
