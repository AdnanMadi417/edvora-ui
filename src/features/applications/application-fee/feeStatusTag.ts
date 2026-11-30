import type { TagTone } from "components/ub/recipes";
import type { FeeStrings } from "features/universities/application-fee/strings";
import { feeDisplayStatus, type ApplicationFeeRequirement, type FeeDisplayStatus, type FeeViewer } from "./applicationFeeRequirement";

type ShownStatus = Exclude<FeeDisplayStatus, "not_required">;

/** Advisors see their own task; staff see whose turn it is. */
const TONES: Record<FeeViewer, Record<ShownStatus, TagTone>> = {
  advisor: { to_pay: "warning", receipt_under_review: "info", receipt_rejected: "danger", paid: "success", upcoming: "neutral" },
  staff: { to_pay: "neutral", receipt_under_review: "warning", receipt_rejected: "danger", paid: "success", upcoming: "neutral" },
};

export interface FeeStatusTag {
  status: ShownStatus;
  label: string;
  tone: TagTone;
}

/** The status tag for a viewer; null when the application has no fee. */
export function feeStatusTag(fee: ApplicationFeeRequirement | null | undefined, viewer: FeeViewer, s: FeeStrings): FeeStatusTag | null {
  const status = feeDisplayStatus(fee);
  if (status === "not_required") return null;
  return { status, label: s.flow.tags[viewer][status], tone: TONES[viewer][status] };
}

/** Days the fee has been due and still not paid (for the DaysTag and the alert); null when it isn't waiting. */
export function feeDaysDue(fee: ApplicationFeeRequirement | null | undefined, now: Date = new Date()): number | null {
  const status = feeDisplayStatus(fee);
  if (status !== "to_pay" && status !== "receipt_rejected") return null;
  const since = Date.parse(fee!.activated_at!);
  return Number.isFinite(since) ? Math.max(0, Math.floor((now.getTime() - since) / 86_400_000)) : null;
}

/** "Application fee: To pay / Under review / Rejected / Paid" for the applications list filter. */
export const feeFilterOptionsOf = (s: FeeStrings) =>
  (["to_pay", "receipt_under_review", "receipt_rejected", "paid"] as const).map((value) => ({ value, label: s.flow.filter[value] }));
