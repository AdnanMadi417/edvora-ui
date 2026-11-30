"use client";

import React, { useId } from "react";
import Combobox from "components/ub/forms/selection/Combobox";
import { fieldControlError, fieldGroup, fieldWrapper } from "components/ub/recipes";
import { FieldError, FieldHelper, FieldLabel, describedBy } from "components/ub/forms/layout/FieldChrome";

export interface MoneyFieldProps {
  label: string;
  /** Accessible name of the currency select. */
  currencyLabel: string;
  /** The amount as typed; validate and parse it in the form. */
  amount: string;
  onAmountChange: (amount: string) => void;
  currency: string;
  onCurrencyChange: (currency: string) => void;
  /** ISO codes, in display order. */
  currencies: readonly string[];
  required?: boolean;
  placeholder?: string;
  error?: string;
  helperText?: string;
  onBlur?: () => void;
  /** Error key(s) for scrollToFirstError. */
  dataField?: string;
}

/**
 * Amount and currency as one control: the pair hovers, focuses and errors as a
 * single field, like PhoneInputField. The order follows the page direction;
 * the digits always read left to right.
 */
export default function MoneyField({ label, currencyLabel, amount, onAmountChange, currency, onCurrencyChange, currencies, required = true, placeholder = "0.00", error, helperText, onBlur, dataField }: MoneyFieldProps) {
  const id = useId();
  const errorId = error ? `${id}-error` : undefined;
  const helperId = helperText ? `${id}-helper` : undefined;
  return (
    <div className={fieldWrapper} data-field={dataField}>
      <FieldLabel htmlFor={id} required={required}>{label}</FieldLabel>
      <div className={`flex h-[50px] w-full items-stretch ${fieldGroup} ${error ? fieldControlError : ""}`}>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          onChange={(event) => onAmountChange(event.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(errorId, helperId)}
          className="ub-tabular min-w-0 flex-1 rounded-s-[33px] bg-transparent ps-[17px] pe-3 text-start text-inherit outline-none placeholder:text-[var(--ub-field-placeholder)]"
        />
        <span aria-hidden="true" className="my-3 w-px shrink-0 bg-[var(--ub-field-ring)]" />
        <span className="relative flex shrink-0">
          <Combobox
            compact
            ariaLabel={currencyLabel}
            value={currency}
            options={currencies.map((code) => ({ value: code, label: code }))}
            onChange={(value) => value && onCurrencyChange(value)}
            triggerClassName="!h-full !w-28 !rounded-none !rounded-e-[33px] !bg-transparent !shadow-none !outline-none"
            className="h-full [&>div]:h-full"
          />
        </span>
      </div>
      <FieldError id={errorId}>{error}</FieldError>
      <FieldHelper id={helperId}>{helperText}</FieldHelper>
    </div>
  );
}
