"use client";

import Alert from "components/ub/feedback/notifications/Alert";
import { normalizeApplicationFee, type ApplicationFee } from "features/universities/application-fee/applicationFee";
import { useFeeStrings } from "features/universities/application-fee/strings";
import { feeMoney, isLocalStudent } from "./applicationFeeRequirement";

export interface NewApplicationFeeNoticeProps {
  university: { name: string; country?: string | null; application_fee?: Partial<ApplicationFee> | null } | null | undefined;
  /** The student's nationality as chosen so far; empty until picked. */
  nationality: string | null | undefined;
  className?: string;
}

/**
 * Tells the Advisor, while applying, whether the Institution's application
 * fee applies and when: the same rule the application gets on creation
 * (international students only; before submission or after the offer).
 */
export default function NewApplicationFeeNotice({ university, nationality, className }: NewApplicationFeeNoticeProps) {
  const s = useFeeStrings();
  if (!university) return null;
  const fee = normalizeApplicationFee(university.application_fee);
  if (!fee.enabled || fee.amount == null) return null;
  const a = s.apply;
  if (nationality && isLocalStudent(nationality, university.country)) {
    return (
      <Alert tone="info" className={className}>
        {a.local(university.name)}
      </Alert>
    );
  }
  const amount = feeMoney(fee.amount, fee.currency);
  return (
    <Alert tone={fee.due === "before_submission" ? "warning" : "info"} title={a.title[fee.due](amount)} className={className}>
      {a.body[fee.due](university.name)}
      {!nationality && <span className="mt-1 block">{a.nationalityPending}</span>}
    </Alert>
  );
}
