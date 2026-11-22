import type { RegistrationOtpProgress } from "./types";

export interface RegistrationProgressPresentation {
  label: string;
  variant: "warning" | "danger" | "attention" | "success" | "neutral";
  canResend: boolean;
}
/** Endpoint tracks the latest attempt per email, including completed accounts. */
export const REGISTRATION_PROGRESS: Record<RegistrationOtpProgress, RegistrationProgressPresentation> = {
  otp_pending: { label: "Awaiting verification", variant: "warning", canResend: true },
  otp_expired: { label: "Expired", variant: "attention", canResend: true },
  max_resends_reached: { label: "Needs re-registration", variant: "danger", canResend: false },
  otp_attempts_exhausted: { label: "Locked — needs resend", variant: "danger", canResend: true },
  completed: { label: "Registered", variant: "success", canResend: false },
};
export const REGISTRATION_PROGRESS_OPTIONS = Object.entries(REGISTRATION_PROGRESS).map(([value, entry]) => ({ value, label: entry.label }));
export function registrationProgress(value: string): RegistrationProgressPresentation {
  return REGISTRATION_PROGRESS[value as RegistrationOtpProgress] ?? { label: "Unknown", variant: "neutral", canResend: false };
}
