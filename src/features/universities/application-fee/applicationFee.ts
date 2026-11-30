/**
 * The Institution's application fee. Fixed rules, so there are no fields for
 * them: international students only; paid by the student, through the Advisor,
 * to the Institution directly. No money goes through Unibexs.
 */
import { DEFAULT_FEE_CURRENCY, FEE_CURRENCIES } from "config/currencies";
import { formatCurrency } from "lib/format";
import type { FeeStrings } from "./strings";

export type ApplicationFeeDue = "before_submission" | "after_offer";

/** As the API sends and receives it. With `enabled` false the rest is kept but ignored. */
export interface ApplicationFee {
  enabled: boolean;
  amount: number | null;
  currency: string;
  due: ApplicationFeeDue;
  refundable: boolean;
}

/** The same fee while it is being edited: the amount stays the text as typed. */
export interface ApplicationFeeForm extends Omit<ApplicationFee, "amount"> {
  amount: string;
}

export const DEFAULT_APPLICATION_FEE: ApplicationFee = {
  enabled: false,
  amount: null,
  currency: DEFAULT_FEE_CURRENCY,
  due: "before_submission",
  refundable: false,
};

/** Missing (an Institution from before this setting) reads as the migration default: no fee. */
export const normalizeApplicationFee = (fee?: Partial<ApplicationFee> | null): ApplicationFee => ({
  ...DEFAULT_APPLICATION_FEE,
  ...Object.fromEntries(Object.entries(fee ?? {}).filter(([, value]) => value != null)),
});

export function toApplicationFeeForm(fee?: Partial<ApplicationFee> | null): ApplicationFeeForm {
  const value = normalizeApplicationFee(fee);
  return { ...value, amount: value.amount == null ? "" : String(value.amount) };
}

export type AmountProblem = "required" | "invalid" | "positive" | "decimals";

export function amountProblem(amount: string): AmountProblem | null {
  const text = amount.trim();
  if (!text) return "required";
  if (!/^-?\d+(\.\d+)?$/.test(text)) return "invalid";
  if (Number(text) <= 0) return "positive";
  if ((text.split(".")[1] ?? "").length > 2) return "decimals";
  return null;
}

/** Errors by form field; empty while the fee is off, whatever the hidden fields hold. */
export function applicationFeeErrors(fee: ApplicationFeeForm, s: FeeStrings): Record<string, string> {
  if (!fee.enabled) return {};
  const errors: Record<string, string> = {};
  const problem = amountProblem(fee.amount);
  if (problem) errors["application_fee.amount"] = s.amountErrors[problem];
  if (!(FEE_CURRENCIES as readonly string[]).includes(fee.currency)) errors["application_fee.currency"] = s.currencyError;
  return errors;
}

/** What the API gets. Off keeps the last valid values so turning it on again restores them. */
export function toApplicationFeePayload(fee: ApplicationFeeForm): ApplicationFee {
  return { ...fee, amount: amountProblem(fee.amount) ? null : Number(fee.amount) };
}

/** "RM200", "RM1,250.50", "USD 50"; "No application fee" when off. */
export function applicationFeeAmount(fee: Partial<ApplicationFee> | null | undefined, s: FeeStrings): string {
  const value = normalizeApplicationFee(fee);
  return value.enabled && value.amount != null ? formatCurrency(value.amount, { currency: value.currency }) : s.none;
}

/** "RM200 · Before submission · Non-refundable", or "No application fee". */
export function applicationFeeSummary(fee: Partial<ApplicationFee> | null | undefined, s: FeeStrings): string {
  const value = normalizeApplicationFee(fee);
  if (!value.enabled || value.amount == null) return s.none;
  return [applicationFeeAmount(value, s), s.due[value.due], value.refundable ? s.refundable : s.nonRefundable].join(" · ");
}
