"use client";

import { useEffect, useState } from "react";
import { ReceiptText } from "lucide-react";
import FormModal from "components/ub/feedback/dialogs/FormModal";
import Alert from "components/ub/feedback/notifications/Alert";
import DocumentUpload from "components/ub/forms/uploads/DocumentUpload";
import { Input } from "components/ub/forms/text/Input";
import { useFeeStrings } from "features/universities/application-fee/strings";
import { feeMoney, normalizeFeeRequirement, receiptFormErrors, type ApplicationFeeRequirement, type ReceiptFormErrors } from "./applicationFeeRequirement";
import type { ReceiptUpload } from "./useApplicationFeeActions";

export interface FeeReceiptUploadDialogProps {
  open: boolean;
  onClose: () => void;
  fee: ApplicationFeeRequirement | null | undefined;
  /** Uploads the receipt; throw to keep the dialog open with `error`. */
  onSubmit: (upload: ReceiptUpload) => Promise<void> | void;
  submitting?: boolean;
  /** Shown above the fields after a failed submit. */
  error?: string | null;
}

const FIELD_IDS = { file: "fee-receipt-file", amount: "fee-receipt-amount", paidAt: "fee-receipt-paid-at", reference: "fee-receipt-reference" } as const;

/** Today in the viewer's own day, YYYY-MM-DD. */
const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Advisor uploads the application fee receipt: the file, amount paid, date paid and payment reference. */
export default function FeeReceiptUploadDialog({ open, onClose, fee, onSubmit, submitting = false, error }: FeeReceiptUploadDialogProps) {
  const s = useFeeStrings();
  const d = s.flow.dialog;
  const value = normalizeFeeRequirement(fee);
  const [file, setFile] = useState<File | null>(null);
  const [amount, setAmount] = useState("");
  const [paidAt, setPaidAt] = useState("");
  const [reference, setReference] = useState("");
  const [errors, setErrors] = useState<ReceiptFormErrors>({});
  const [tried, setTried] = useState(false);
  const today = localToday();

  // A fresh form each time it opens, with the fee amount filled in.
  useEffect(() => {
    if (!open) return;
    setFile(null);
    setAmount(value.amount != null ? String(value.amount) : "");
    setPaidAt("");
    setReference("");
    setErrors({});
    setTried(false);
  }, [open, value.amount]);

  const validate = (next = { file, amount, paidAt, reference }) =>
    receiptFormErrors({ file: next.file ? { name: next.file.name, key: null } : null, amount: next.amount, paidAt: next.paidAt, reference: next.reference }, today, {
      file: d.errors.file,
      amount: s.amountErrors,
      paidAt: d.errors.paidAt,
      paidAtFuture: d.errors.paidAtFuture,
      reference: d.errors.reference,
    });

  // After the first submit, errors follow the fields as they're fixed.
  const update = <K extends "file" | "amount" | "paidAt" | "reference">(key: K, next: { file: File | null; amount: string; paidAt: string; reference: string }[K]) => {
    const state = { file, amount, paidAt, reference, [key]: next };
    if (tried) setErrors(validate(state));
  };

  const submit = async () => {
    setTried(true);
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length || !file) return;
    await onSubmit({ file, amountPaid: Number(amount), paidAt, reference });
  };

  const summary = (Object.keys(errors) as (keyof ReceiptFormErrors)[]).map((key) => ({ fieldId: FIELD_IDS[key], message: errors[key]! }));
  const currency = value.currency === "MYR" ? "RM" : value.currency;

  return (
    <FormModal
      open={open}
      onClose={onClose}
      size="md"
      icon={ReceiptText}
      title={d.title}
      description={value.amount != null ? d.description(feeMoney(value.amount, value.currency)) : undefined}
      onSubmit={submit}
      submitLabel={submitting ? d.submitting : s.flow.upload}
      submitting={submitting}
      errors={summary}
      dirty={!!file || !!reference || !!paidAt}
    >
      <div className="grid gap-5">
        {error && <Alert tone="danger">{error}</Alert>}
        <DocumentUpload
          id={FIELD_IDS.file}
          label={d.fileLabel}
          description={d.fileHelp}
          file={file}
          onFileChange={(next) => {
            setFile(next);
            update("file", next);
          }}
          onRemove={() => {
            setFile(null);
            update("file", null);
          }}
          error={errors.file}
          disabled={submitting}
          required
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            id={FIELD_IDS.amount}
            label={s.flow.amountPaid}
            value={amount}
            onChange={(next) => {
              setAmount(next);
              update("amount", next);
            }}
            prefix={currency}
            inputMode="decimal"
            helperText={d.amountHelp}
            error={errors.amount}
            disabled={submitting}
            required
            className="ub-tabular"
          />
          <Input
            id={FIELD_IDS.paidAt}
            type="date"
            label={s.flow.paidAt}
            value={paidAt}
            max={today}
            onChange={(next) => {
              setPaidAt(next);
              update("paidAt", next);
            }}
            error={errors.paidAt}
            disabled={submitting}
            required
          />
        </div>
        <Input
          id={FIELD_IDS.reference}
          label={s.flow.reference}
          value={reference}
          onChange={(next) => {
            setReference(next);
            update("reference", next);
          }}
          helperText={d.referenceHelp}
          error={errors.reference}
          disabled={submitting}
          autoComplete="off"
          required
        />
      </div>
    </FormModal>
  );
}
