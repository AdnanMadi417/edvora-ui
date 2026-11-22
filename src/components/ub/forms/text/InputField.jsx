"use client";

import React from "react";
import Input from "./Input";
import { nestedSelectValue } from "../selection/normalizeSelectOptions";

/** Compatibility adapter over Input. Preserve legacy email normalization,
 * reference casing, disabled-only helper copy and formData callback shape. */
export default function InputField({
  label, field, dataField = undefined, type = "text", required = true,
  placeholder = "", formData, errors = {}, updateFormData, onBlur = undefined,
  disabled = false, helperText = "", hint = "", reference = undefined,
  tabular = undefined,
}) {
  const error = errors?.[field];
  const isReference = reference ?? /passport/i.test(String(field ?? ""));
  const isTabular = tabular ?? type === "number";
  const helper = !error ? (disabled && helperText ? helperText : hint) : "";
  return (
    <div data-field={dataField ?? field}>
      <Input
        label={label}
        type={type}
        required={required}
        value={String(nestedSelectValue(formData, field) ?? "")}
        onChange={(value) => updateFormData(field, type === "email" ? value.toLowerCase() : value)}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={disabled}
        helperText={helper}
        error={error}
        {...(type === "date" ? { min: "1900-01-01", max: "2099-12-31" } : {})}
        className={[isReference && "ub-ref", isTabular && "ub-tabular"].filter(Boolean).join(" ")}
      />
    </div>
  );
}
