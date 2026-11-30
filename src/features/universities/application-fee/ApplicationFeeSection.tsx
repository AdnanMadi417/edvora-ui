"use client";

import { useId } from "react";
import { FEE_CURRENCIES } from "config/currencies";
import SectionCard from "components/ub/data/cards/SectionCard";
import MoneyField from "components/ub/forms/numeric/MoneyField";
import SegmentedToggleField from "components/ub/forms/choices/SegmentedToggleField";
import Toggle from "components/ub/forms/choices/Toggle";
import { FieldHelper, FieldLabel } from "components/ub/forms/layout/FieldChrome";
import type { ApplicationFeeForm } from "./applicationFee";
import { useFeeStrings } from "./strings";

/**
 * The "Application fee" section of the Institution create and edit forms.
 * Turning it off hides the fields and keeps their values.
 */
export default function ApplicationFeeSection({
  value,
  onChange,
  errors,
  onAmountBlur,
  as = "h2",
}: {
  value: ApplicationFeeForm;
  onChange: (value: ApplicationFeeForm) => void;
  errors: Record<string, string>;
  onAmountBlur?: () => void;
  as?: "h2" | "h3";
}) {
  const s = useFeeStrings();
  const id = useId();
  const set = (patch: Partial<ApplicationFeeForm>) => onChange({ ...value, ...patch });
  const helperId = `${id}-due-helper`;
  return (
    <SectionCard title={s.title} as={as}>
      <div className="space-y-5">
        <Toggle label={s.charges} checked={value.enabled} onChange={(enabled) => set({ enabled })} switchPosition="end" />
        {value.enabled && (
          <>
            <div className="max-w-sm">
              <MoneyField
                label={s.amount}
                currencyLabel={s.currency}
                amount={value.amount}
                onAmountChange={(amount) => set({ amount })}
                currency={value.currency}
                onCurrencyChange={(currency) => set({ currency })}
                currencies={FEE_CURRENCIES}
                error={errors["application_fee.amount"] || errors["application_fee.currency"]}
                onBlur={onAmountBlur}
                dataField="application_fee.amount"
              />
            </div>
            <div>
              <FieldLabel as="span" id={`${id}-due`}>{s.dueLabel}</FieldLabel>
              <SegmentedToggleField
                field="after_offer"
                leftText={s.due.before_submission}
                rightText={s.due.after_offer}
                formData={{ after_offer: value.due === "after_offer" }}
                updateFormData={(_, afterOffer) => set({ due: afterOffer ? "after_offer" : "before_submission" })}
                aria-labelledby={`${id}-due`}
                aria-describedby={value.due === "before_submission" ? helperId : undefined}
              />
              {value.due === "before_submission" && <FieldHelper id={helperId}>{s.beforeSubmissionHelper}</FieldHelper>}
            </div>
            <Toggle label={s.refundable} checked={value.refundable} onChange={(refundable) => set({ refundable })} switchPosition="end" />
          </>
        )}
        <p className="text-ub-body-sm text-ub-text-tertiary">{s.rules}</p>
      </div>
    </SectionCard>
  );
}
