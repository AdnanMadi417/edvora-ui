/**
 * The application fee as a requirement inside an application's stage.
 *
 * Copied from the Institution when the application is created. International
 * students only. The student pays the Institution; Unibexs only checks the
 * receipt. Before submission → a stage 1 requirement; after offer → stage 2,
 * due once the offer is issued.
 */
import { formatCurrency } from "lib/format";
import { amountProblem, normalizeApplicationFee, type ApplicationFee, type ApplicationFeeDue } from "features/universities/application-fee/applicationFee";

export type FeeStatus = "not_required" | "to_pay" | "receipt_under_review" | "receipt_rejected" | "paid";
export type FeeStage = 1 | 2;
export type FeeViewer = "advisor" | "staff";

export interface FeeReceipt {
  file_name: string;
  file_key: string | null;
  file_url: string | null;
  amount_paid: number;
  /** The day the student paid, YYYY-MM-DD. */
  paid_at: string;
  payment_reference: string;
  uploaded_by: string;
  uploaded_at: string;
}

export interface FeeReview {
  reviewed_by: string;
  reviewed_at: string;
  decision: "approved" | "rejected";
  rejection_reason: string | null;
}

/** As the API sends it on the application (list rows and details). */
export interface ApplicationFeeRequirement {
  required: boolean;
  amount: number | null;
  currency: string;
  due: ApplicationFeeDue;
  stage: FeeStage | null;
  refundable: boolean;
  status: FeeStatus;
  /** When the fee became due: creation for stage 1, the offer for stage 2. Null until then. */
  activated_at: string | null;
  receipt: FeeReceipt | null;
  review: FeeReview | null;
}

/** What an application without a fee carries, including every application from before this feature. */
export const NO_APPLICATION_FEE: ApplicationFeeRequirement = {
  required: false,
  amount: null,
  currency: "MYR",
  due: "before_submission",
  stage: null,
  refundable: false,
  status: "not_required",
  activated_at: null,
  receipt: null,
  review: null,
};

export const normalizeFeeRequirement = (fee?: Partial<ApplicationFeeRequirement> | null): ApplicationFeeRequirement =>
  fee?.required ? { ...NO_APPLICATION_FEE, ...fee, required: true } : NO_APPLICATION_FEE;

export const feeStageFor = (due: ApplicationFeeDue): FeeStage => (due === "after_offer" ? 2 : 1);

/** Local = the student's nationality is the Institution's country. Unknown nationality counts as international. */
export function isLocalStudent(nationality: string | null | undefined, institutionCountry: string | null | undefined) {
  const a = nationality?.trim().toLocaleLowerCase();
  const b = institutionCountry?.trim().toLocaleLowerCase();
  return !!a && !!b && (a === b || (b === "malaysia" && a === "malaysian"));
}

/** The snapshot taken when an application is created. Stage 1 fees are due at once; stage 2 at the offer. */
export function feeForNewApplication(
  institutionFee: Partial<ApplicationFee> | null | undefined,
  student: { nationality: string | null | undefined; institutionCountry: string | null | undefined },
  now: string,
): ApplicationFeeRequirement {
  const fee = normalizeApplicationFee(institutionFee);
  if (!fee.enabled || fee.amount == null || isLocalStudent(student.nationality, student.institutionCountry)) return NO_APPLICATION_FEE;
  const stage = feeStageFor(fee.due);
  return {
    required: true,
    amount: fee.amount,
    currency: fee.currency,
    due: fee.due,
    stage,
    refundable: fee.refundable,
    status: "to_pay",
    activated_at: stage === 1 ? now : null,
    receipt: null,
    review: null,
  };
}

/** The stage 2 fee becomes due when the offer is issued. */
export const activateFee = (fee: ApplicationFeeRequirement, now: string): ApplicationFeeRequirement =>
  fee.required && !fee.activated_at ? { ...fee, activated_at: now, status: "to_pay" } : fee;

/** The status to show: "upcoming" while a stage 2 fee waits for the offer. */
export type FeeDisplayStatus = FeeStatus | "upcoming";
export function feeDisplayStatus(fee: ApplicationFeeRequirement | null | undefined): FeeDisplayStatus {
  const value = normalizeFeeRequirement(fee);
  if (!value.required) return "not_required";
  if (!value.activated_at) return "upcoming";
  return value.status;
}

export const canUploadReceipt = (fee: ApplicationFeeRequirement | null | undefined) => {
  const status = feeDisplayStatus(fee);
  return status === "to_pay" || status === "receipt_rejected";
};

export const canReviewReceipt = (fee: ApplicationFeeRequirement | null | undefined) => feeDisplayStatus(fee) === "receipt_under_review";

export interface ReceiptInput {
  file_name: string;
  file_key: string | null;
  file_url?: string | null;
  amount_paid: number;
  paid_at: string;
  payment_reference: string;
}

export class FeeTransitionError extends Error {}

export function uploadReceipt(fee: ApplicationFeeRequirement, input: ReceiptInput, by: string, now: string): ApplicationFeeRequirement {
  if (!canUploadReceipt(fee)) throw new FeeTransitionError("The application fee receipt can't be uploaded now.");
  return {
    ...fee,
    status: "receipt_under_review",
    receipt: {
      file_name: input.file_name,
      file_key: input.file_key,
      file_url: input.file_url ?? null,
      amount_paid: input.amount_paid,
      paid_at: input.paid_at,
      payment_reference: input.payment_reference.trim(),
      uploaded_by: by,
      uploaded_at: now,
    },
    review: null,
  };
}

export function reviewReceipt(
  fee: ApplicationFeeRequirement,
  decision: { decision: "approved" | "rejected"; rejection_reason?: string | null },
  by: string,
  now: string,
): ApplicationFeeRequirement {
  if (!canReviewReceipt(fee)) throw new FeeTransitionError("There is no application fee receipt to review.");
  const reason = decision.rejection_reason?.trim() || null;
  if (decision.decision === "rejected" && !reason) throw new FeeTransitionError("Enter the reason for rejecting the receipt.");
  return {
    ...fee,
    status: decision.decision === "approved" ? "paid" : "receipt_rejected",
    review: { reviewed_by: by, reviewed_at: now, decision: decision.decision, rejection_reason: decision.decision === "rejected" ? reason : null },
  };
}

/** "RM200", "USD 50". */
export const feeMoney = (amount: number, currency: string) => formatCurrency(amount, { currency });

/** Paid amount differs from the fee: a warning for the reviewer, never a block. */
export function amountMismatch(fee: ApplicationFeeRequirement | null | undefined): { paid: string; expected: string } | null {
  const value = normalizeFeeRequirement(fee);
  if (!value.receipt || value.amount == null) return null;
  if (Math.abs(value.receipt.amount_paid - value.amount) < 0.005) return null;
  return { paid: feeMoney(value.receipt.amount_paid, value.currency), expected: feeMoney(value.amount, value.currency) };
}

export interface ReceiptForm {
  file: { name: string; key: string | null } | null;
  amount: string;
  paidAt: string;
  reference: string;
}

export type ReceiptFormErrors = Partial<Record<"file" | "amount" | "paidAt" | "reference", string>>;

/** Upload dialog validation. `today` is YYYY-MM-DD in the viewer's day. */
export function receiptFormErrors(form: ReceiptForm, today: string, s: { file: string; amount: Record<string, string>; paidAt: string; paidAtFuture: string; reference: string }): ReceiptFormErrors {
  const errors: ReceiptFormErrors = {};
  if (!form.file) errors.file = s.file;
  const problem = amountProblem(form.amount);
  if (problem) errors.amount = s.amount[problem];
  if (!form.paidAt) errors.paidAt = s.paidAt;
  else if (form.paidAt > today) errors.paidAt = s.paidAtFuture;
  if (!form.reference.trim()) errors.reference = s.reference;
  return errors;
}
