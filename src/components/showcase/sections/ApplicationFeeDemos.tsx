"use client";

// Template-page demos for the application fee inside the application flow:
// the card in every status for both viewers, the Advisor's upload dialog and
// the reviewer's drawer (with the amount-mismatch warning).

import { useState } from "react";
import Button from "components/ub/core/buttons/Button";
import ApplicationFeeCard from "features/applications/application-fee/ApplicationFeeCard";
import FeeReceiptReviewDrawer from "features/applications/application-fee/FeeReceiptReviewDrawer";
import FeeReceiptUploadDialog from "features/applications/application-fee/FeeReceiptUploadDialog";
import type { ApplicationFeeRequirement, FeeViewer } from "features/applications/application-fee/applicationFeeRequirement";
import { Demo, StateSwitch, Variant } from "../Showcase";

type DemoStatus = "upcoming" | "to_pay" | "receipt_under_review" | "receipt_rejected" | "paid";

const RECEIPT = {
  file_name: "sunway-application-fee.pdf",
  file_key: null,
  file_url: null,
  amount_paid: 200,
  paid_at: "2026-06-10",
  payment_reference: "SU-FEE-20931",
  uploaded_by: "Global Pathways Education",
  uploaded_at: "2026-06-12T09:30:00+08:00",
};

const BASE: ApplicationFeeRequirement = {
  required: true,
  amount: 200,
  currency: "MYR",
  due: "before_submission",
  stage: 1,
  refundable: false,
  status: "to_pay",
  activated_at: "2026-06-01T09:00:00+08:00",
  receipt: null,
  review: null,
};

/** The demo fee in each status. */
export function demoFee(status: DemoStatus, amountPaid = 200): ApplicationFeeRequirement {
  switch (status) {
    case "upcoming":
      return { ...BASE, amount: 50, currency: "USD", due: "after_offer", stage: 2, refundable: true, activated_at: null };
    case "to_pay":
      return BASE;
    case "receipt_under_review":
      return { ...BASE, status, receipt: { ...RECEIPT, amount_paid: amountPaid } };
    case "receipt_rejected":
      return { ...BASE, status, receipt: RECEIPT, review: { reviewed_by: "Unibexs", reviewed_at: "2026-06-13T10:00:00+08:00", decision: "rejected", rejection_reason: "Receipt is blurry, upload a clearer copy" } };
    case "paid":
      return { ...BASE, status, receipt: RECEIPT, review: { reviewed_by: "Unibexs", reviewed_at: "2026-06-13T10:00:00+08:00", decision: "approved", rejection_reason: null } };
  }
}

const STATUSES = ["to_pay", "receipt_under_review", "receipt_rejected", "paid", "upcoming"] as const;
const noop = () => undefined;

export default function ApplicationFeeDemos() {
  const [status, setStatus] = useState<DemoStatus>("to_pay");
  const [viewer, setViewer] = useState<FeeViewer>("advisor");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [mismatch, setMismatch] = useState<"matches" | "mismatch">("mismatch");

  return (
    <>
      <Demo
        name="ApplicationFeeCard"
        path="features/applications/application-fee/ApplicationFeeCard.tsx"
        description="The application fee as a requirement of its stage, on the Summary tab. Advisors see their task (to pay, warning); staff see whose turn it is (Waiting on Advisor, neutral). Renders nothing without a fee."
        code={`<ApplicationFeeCard fee={application.application_fee} viewer="advisor" onUpload={openUpload} onViewReceipt={viewReceipt} />`}
      >
        <div className="flex flex-wrap gap-3">
          <StateSwitch<DemoStatus> value={status} options={STATUSES} onChange={setStatus} label="Fee status" />
          <StateSwitch<FeeViewer> value={viewer} options={["advisor", "staff"] as const} onChange={setViewer} label="Viewer" />
        </div>
        <div className="max-w-ub-form">
          <ApplicationFeeCard fee={demoFee(status, 180)} viewer={viewer} onUpload={noop} onReview={noop} onViewReceipt={noop} />
        </div>
      </Demo>

      <Demo
        name="FeeReceiptUploadDialog"
        path="features/applications/application-fee/FeeReceiptUploadDialog.tsx"
        description="The Advisor uploads the receipt: file, amount paid (filled with the fee), date paid (not in the future) and payment reference. Errors show as a summary that links to each field."
        code={`<FeeReceiptUploadDialog open={open} onClose={close} fee={fee} onSubmit={uploadReceipt} submitting={uploading} />`}
      >
        <Button variant="primary" text="Upload receipt" onClick={() => setUploadOpen(true)} />
        <FeeReceiptUploadDialog open={uploadOpen} onClose={() => setUploadOpen(false)} fee={demoFee("to_pay")} onSubmit={() => setUploadOpen(false)} />
      </Demo>

      <Demo
        name="FeeReceiptReviewDrawer"
        path="features/applications/application-fee/FeeReceiptReviewDrawer.tsx"
        description="Account manager or admin checks the receipt: preview, amount paid against the fee, date and reference. A different amount warns but never blocks. Reject needs a reason the Advisor sees."
        code={`<FeeReceiptReviewDrawer open={open} onClose={close} fee={fee} previewUrl={url} onApprove={approve} onReject={reject} />`}
      >
        <StateSwitch<"matches" | "mismatch"> value={mismatch} options={["matches", "mismatch"] as const} onChange={setMismatch} label="Amount paid" />
        <Variant label={mismatch === "mismatch" ? "Paid RM180 against a RM200 fee" : "Paid the full RM200"}>
          <Button variant="primary" text="Review receipt" onClick={() => setReviewOpen(true)} />
        </Variant>
        <FeeReceiptReviewDrawer
          open={reviewOpen}
          onClose={() => setReviewOpen(false)}
          fee={demoFee("receipt_under_review", mismatch === "mismatch" ? 180 : 200)}
          studentName="Nur Aisyah Binti Kamal"
          onApprove={() => setReviewOpen(false)}
          onReject={() => setReviewOpen(false)}
        />
      </Demo>
    </>
  );
}
