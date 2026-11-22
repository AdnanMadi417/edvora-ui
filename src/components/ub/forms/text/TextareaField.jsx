"use client";

import React from "react";
import Textarea from "./Textarea";
import { nestedSelectValue } from "../selection/normalizeSelectOptions";

/** Compatibility adapter; label, error, sizing and focus come from Textarea. */
export default function TextareaField({ label, field, required = true, placeholder = "", formData, errors = {}, updateFormData, onBlur = undefined, disabled = false, hint = "" }) {
  const error = errors?.[field];
  return (
    <div data-field={field}>
      <Textarea
        label={label}
        value={String(nestedSelectValue(formData, field) ?? "")}
        onChange={(value) => updateFormData(field, value)}
        required={required}
        placeholder={placeholder}
        onBlur={onBlur}
        disabled={disabled}
        helperText={error ? undefined : hint}
        error={error}
        rows={3}
        className="block"
      />
    </div>
  );
}
