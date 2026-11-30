import { getDaysLevel } from "components/ub/data/badges/DaysTag";
import type { ApplicationAlert } from "features/applications/components/ApplicationAlerts";
import type { FeeStrings } from "features/universities/application-fee/strings";
import { applicationFeeSummary } from "features/universities/application-fee/applicationFee";
import { canReviewReceipt, canUploadReceipt, normalizeFeeRequirement, type ApplicationFeeRequirement, type FeeViewer } from "./applicationFeeRequirement";
import { feeDaysDue, feeStatusTag } from "./feeStatusTag";

/** The tracker's next step while the fee waits on this viewer; null otherwise. */
export function feeNextStep(fee: ApplicationFeeRequirement | null | undefined, viewer: FeeViewer, s: FeeStrings): string | null {
  if (viewer === "advisor" && canUploadReceipt(fee)) return s.flow.nextStep.advisor;
  if (viewer === "staff" && canReviewReceipt(fee)) return s.flow.nextStep.staff;
  return null;
}

/** "Application fee not paid" once the fee has waited past the orange DaysTag threshold (8 days). */
export function feeAlert(fee: ApplicationFeeRequirement | null | undefined, viewer: FeeViewer, s: FeeStrings, now: Date = new Date()): ApplicationAlert | null {
  const days = feeDaysDue(fee, now);
  if (days == null) return null;
  const level = getDaysLevel("waiting", days);
  if (level !== "orange" && level !== "red") return null;
  return { id: "application-fee-overdue", tone: "warning", title: s.flow.alertTitle, body: s.flow.alertBody[viewer](days) };
}

/** The Summary card row: "RM200 · Before submission · Application fee to pay", or "No application fee". */
export function feeSummaryLine(fee: ApplicationFeeRequirement | null | undefined, viewer: FeeViewer, s: FeeStrings): string {
  const value = normalizeFeeRequirement(fee);
  const tag = feeStatusTag(value, viewer, s);
  if (!tag || value.amount == null) return s.none;
  return [applicationFeeSummary({ enabled: true, amount: value.amount, currency: value.currency, due: value.due, refundable: value.refundable }, s), tag.label].join(" · ");
}
