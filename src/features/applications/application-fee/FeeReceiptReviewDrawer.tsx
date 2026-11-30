"use client";

import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import Button from "components/ub/core/buttons/Button";
import TextButton from "components/ub/core/buttons/TextButton";
import DescriptionList from "components/ub/data/display/DescriptionList";
import Drawer from "components/ub/feedback/dialogs/Drawer";
import Alert from "components/ub/feedback/notifications/Alert";
import { Textarea } from "components/ub/forms/text/Textarea";
import { formatDisplayDate } from "lib/format";
import { useFeeStrings } from "features/universities/application-fee/strings";
import { amountMismatch, feeMoney, normalizeFeeRequirement, type ApplicationFeeRequirement } from "./applicationFeeRequirement";

export interface FeeReceiptReviewDrawerProps {
  open: boolean;
  onClose: () => void;
  fee: ApplicationFeeRequirement | null | undefined;
  /** Whose receipt it is, under the title. */
  studentName?: string | null;
  /** A viewable URL for the receipt (signed when the API stores a key). */
  previewUrl?: string | null;
  onApprove: () => Promise<void> | void;
  /** The reason is required and shown to the Advisor. */
  onReject: (reason: string) => Promise<void> | void;
  submitting?: boolean;
  error?: string | null;
}

const IMAGE = /\.(png|jpe?g|webp|gif)(\?|$)/i;
const tabular = (text: string) => (
  <span dir="ltr" className="ub-tabular">
    {text}
  </span>
);

/**
 * Account manager or admin checks the Advisor's application fee receipt:
 * preview, amount paid against the fee (a mismatch warns, never blocks), date
 * and reference, then approve, or reject with a reason.
 */
export default function FeeReceiptReviewDrawer({ open, onClose, fee, studentName, previewUrl, onApprove, onReject, submitting = false, error }: FeeReceiptReviewDrawerProps) {
  const s = useFeeStrings();
  const f = s.flow;
  const value = normalizeFeeRequirement(fee);
  const receipt = value.receipt;
  const mismatch = amountMismatch(value);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const reasonRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    setRejecting(false);
    setReason("");
    setReasonError(null);
  }, [open]);

  useEffect(() => {
    if (rejecting) reasonRef.current?.focus();
  }, [rejecting]);

  const reject = async () => {
    if (!reason.trim()) {
      setReasonError(f.drawer.reasonError);
      reasonRef.current?.focus();
      return;
    }
    await onReject(reason.trim());
  };

  const footer = rejecting ? (
    <>
      <Button variant="secondary" text={f.drawer.cancel} onClick={() => setRejecting(false)} disabled={submitting} />
      <Button variant="destructive" text={f.drawer.confirmReject} onClick={reject} loading={submitting} />
    </>
  ) : (
    <>
      <Button variant="secondary" text={f.drawer.reject} icon={<X className="h-4 w-4" aria-hidden />} onClick={() => setRejecting(true)} disabled={submitting || !receipt} />
      <Button variant="positive" text={f.drawer.approve} icon={<Check className="h-4 w-4" aria-hidden />} onClick={() => onApprove()} loading={submitting} disabled={!receipt} />
    </>
  );

  return (
    <Drawer open={open} onClose={onClose} title={f.drawer.title} description={studentName ?? undefined} footer={footer} closeOnScrimClick={!submitting}>
      <div className="grid gap-5">
        <div aria-live="polite" className="empty:hidden">
          {error && <Alert tone="danger">{error}</Alert>}
        </div>
        {receipt ? (
          <>
            <figure className="overflow-hidden rounded-ub-lg border border-ub-border bg-ub-surface-muted">
              {previewUrl && IMAGE.test(receipt.file_name || previewUrl) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt={`${f.receipt}: ${receipt.file_name}`} className="max-h-80 w-full object-contain" />
              ) : previewUrl ? (
                <iframe src={previewUrl} title={`${f.receipt}: ${receipt.file_name}`} className="h-72 w-full bg-ub-surface" />
              ) : (
                <p className="p-6 text-center text-ub-body-sm text-ub-text-secondary">{f.drawer.noPreview}</p>
              )}
              <figcaption className="flex min-w-0 items-center justify-between gap-3 border-t border-ub-border px-4 py-2">
                <span dir="auto" className="min-w-0 truncate text-ub-label-sm text-ub-text-secondary">
                  {receipt.file_name}
                </span>
                {previewUrl && (
                  <TextButton href={previewUrl} target="_blank" rel="noopener" size="sm" trailingIcon="external-link" className="shrink-0 [@media(pointer:coarse)]:min-h-11">
                    {f.viewReceipt}
                  </TextButton>
                )}
              </figcaption>
            </figure>
            {mismatch && (
              <Alert tone="warning">{f.drawer.mismatch(mismatch.paid, mismatch.expected)}</Alert>
            )}
            <DescriptionList
              columns={2}
              items={[
                { label: f.drawer.fee, value: value.amount != null ? tabular(feeMoney(value.amount, value.currency)) : null },
                { label: f.amountPaid, value: tabular(feeMoney(receipt.amount_paid, value.currency)) },
                { label: f.paidAt, value: tabular(formatDisplayDate(receipt.paid_at)) },
                { label: f.reference, value: <span dir="auto" className="break-all">{receipt.payment_reference}</span> },
                { label: f.uploaded, value: <span dir="auto">{`${formatDisplayDate(receipt.uploaded_at)} · ${receipt.uploaded_by}`}</span> },
                { label: s.dueLabel, value: s.due[value.due] },
              ]}
            />
            {rejecting && (
              <Textarea
                ref={reasonRef}
                id="fee-receipt-reject-reason"
                label={f.drawer.reasonLabel}
                helperText={f.drawer.reasonHelp}
                value={reason}
                onChange={(next) => {
                  setReason(next);
                  if (reasonError && next.trim()) setReasonError(null);
                }}
                error={reasonError}
                maxLength={500}
                rows={3}
                required
                disabled={submitting}
              />
            )}
          </>
        ) : (
          <p className="text-ub-body-md text-ub-text-secondary">{f.drawer.noPreview}</p>
        )}
      </div>
    </Drawer>
  );
}
