"use client";

import { applicationFeeAmount, normalizeApplicationFee, type ApplicationFee } from "./applicationFee";
import { useFeeStrings } from "./strings";

export interface ApplicationFeeDetailsProps {
  fee: Partial<ApplicationFee> | null | undefined;
  /** Show the "Application fee" heading bar (default). Off when the surrounding card already names it. */
  showTitle?: boolean;
  className?: string;
}

/**
 * The Institution's application fee: amount, when it's due, refund and how
 * it's paid. Read-only; used on the program and university details pages.
 */
export default function ApplicationFeeDetails({ fee, showTitle = true, className }: ApplicationFeeDetailsProps) {
  const s = useFeeStrings();
  const value = normalizeApplicationFee(fee);
  const on = value.enabled && value.amount != null;
  return (
    <section aria-label={s.title} className={`overflow-hidden rounded-ub-md border border-ub-border ${className ?? ""}`}>
      {showTitle && <h3 className="bg-ub-surface-subtle px-4 py-3 text-ub-label-md text-ub-text-primary">{s.title}</h3>}
      {on ? (
        <dl className="divide-y divide-ub-border">
          {[
            [s.amount, <span key="a" className="ub-tabular font-medium">{applicationFeeAmount(value, s)}</span>],
            [
              s.dueLabel,
              <span key="d">
                {s.due[value.due]}
                <span className="block text-ub-body-sm text-ub-text-tertiary">
                  {value.due === "before_submission" ? s.beforeSubmissionHelper : s.afterOfferHelper}
                </span>
              </span>,
            ],
            [s.refundLabel, value.refundable ? s.refundable : s.nonRefundable],
            [s.paymentLabel, s.rules],
          ].map(([label, content]) => (
            <div key={String(label)} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 px-4 py-3 text-ub-body-sm sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
              <dt className="text-ub-text-secondary">{label}</dt>
              <dd className="min-w-0 text-ub-text-primary">{content}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="px-4 py-4 text-ub-body-sm text-ub-text-secondary">{s.noneDetail}</p>
      )}
    </section>
  );
}
