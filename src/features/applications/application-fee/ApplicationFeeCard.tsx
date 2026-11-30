"use client";

import { Upload, ReceiptText } from "lucide-react";
import Button from "components/ub/core/buttons/Button";
import TextButton from "components/ub/core/buttons/TextButton";
import Tag from "components/ub/data/badges/Tag";
import SectionCard from "components/ub/data/cards/SectionCard";
import DescriptionList from "components/ub/data/display/DescriptionList";
import Alert from "components/ub/feedback/notifications/Alert";
import { formatDisplayDate } from "lib/format";
import { useFeeStrings } from "features/universities/application-fee/strings";
import {
  amountMismatch,
  canReviewReceipt,
  canUploadReceipt,
  feeMoney,
  normalizeFeeRequirement,
  type ApplicationFeeRequirement,
  type FeeViewer,
} from "./applicationFeeRequirement";
import { feeStatusTag } from "./feeStatusTag";

export interface ApplicationFeeCardProps {
  fee: ApplicationFeeRequirement | null | undefined;
  viewer: FeeViewer;
  /** Advisor: opens the upload dialog. Shown while the fee is to pay or the receipt was rejected. */
  onUpload?: () => void;
  /** Staff: opens the review drawer. Shown while a receipt waits for review. */
  onReview?: () => void;
  /** Opens the uploaded receipt. */
  onViewReceipt?: () => void;
  id?: string;
  className?: string;
}

const tabular = (text: string) => (
  <span dir="ltr" className="ub-tabular">
    {text}
  </span>
);

/**
 * The application fee inside its stage: what's due, the receipt, and the next
 * action for the viewer. Renders nothing when the application has no fee.
 */
export default function ApplicationFeeCard({ fee, viewer, onUpload, onReview, onViewReceipt, id = "application-fee", className }: ApplicationFeeCardProps) {
  const s = useFeeStrings();
  const value = normalizeFeeRequirement(fee);
  const tag = feeStatusTag(value, viewer, s);
  if (!tag || value.amount == null) return null;

  const f = s.flow;
  const receipt = value.receipt;
  const mismatch = viewer === "staff" && tag.status === "receipt_under_review" ? amountMismatch(value) : null;
  const rejection = tag.status === "receipt_rejected" ? value.review?.rejection_reason : null;
  const action =
    viewer === "advisor" && canUploadReceipt(value) && onUpload ? (
      <Button variant="primary" onClick={onUpload} icon={<Upload className="h-4 w-4" aria-hidden />} text={tag.status === "receipt_rejected" ? f.uploadNew : f.upload} className="min-h-11 w-full sm:w-auto" />
    ) : viewer === "staff" && canReviewReceipt(value) && onReview ? (
      <Button variant="primary" onClick={onReview} icon={<ReceiptText className="h-4 w-4" aria-hidden />} text={f.review} className="min-h-11 w-full sm:w-auto" />
    ) : null;

  return (
    <SectionCard
      id={id}
      title={s.title}
      description={value.stage ? f.stageRequirement[value.stage] : undefined}
      action={<Tag tone={tag.tone}>{tag.label}</Tag>}
      className={className}
      footer={
        action || (receipt?.file_url && onViewReceipt) ? (
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            {receipt?.file_url && onViewReceipt && (
              <TextButton onClick={onViewReceipt} leadingIcon="file-text" className="min-h-11 self-start sm:self-auto">
                {f.viewReceipt}
              </TextButton>
            )}
            {action}
          </div>
        ) : undefined
      }
    >
      <div className="grid gap-4">
        <p aria-live="polite" className="text-ub-body-md text-ub-text-secondary">
          {f.body[viewer][tag.status]}
        </p>
        {rejection && (
          <Alert tone="danger" title={f.rejectedTitle}>
            {rejection}
          </Alert>
        )}
        {mismatch && <Alert tone="warning">{f.drawer.mismatch(mismatch.paid, mismatch.expected)}</Alert>}
        <DescriptionList
          columns={2}
          items={[
            { label: s.amount, value: tabular(feeMoney(value.amount, value.currency)) },
            { label: s.dueLabel, value: s.due[value.due] },
            { label: s.refundLabel, value: value.refundable ? s.refundable : s.nonRefundable },
            ...(receipt
              ? [
                  { label: f.amountPaid, value: tabular(feeMoney(receipt.amount_paid, value.currency)) },
                  { label: f.paidAt, value: tabular(formatDisplayDate(receipt.paid_at)) },
                  { label: f.reference, value: <span dir="auto" className="break-all">{receipt.payment_reference}</span> },
                  { label: f.uploaded, value: tabular(formatDisplayDate(receipt.uploaded_at)) },
                ]
              : []),
            ...(tag.status === "paid" && value.review ? [{ label: f.approvedOn, value: tabular(formatDisplayDate(value.review.reviewed_at)) }] : []),
          ]}
        />
      </div>
    </SectionCard>
  );
}
