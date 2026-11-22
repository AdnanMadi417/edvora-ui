import type { Role } from "features/roles/types";

/** Keep invitation, directory and detail labels aligned for supported roles. */
export const STAFF_ROLES = [
  { value: "admin", label: "Admin", description: "Manage applications, advisors, staff accounts and finance workflows." },
  { value: "reviewer", label: "Reviewer", description: "Review advisor profiles and registration progress." },
  { value: "finance", label: "Finance", description: "Handle university pay-ins, Advisor payouts, commission corrections and disputes." },
  { value: "data_entry", label: "Data entry", description: "Maintain programs, universities and catalogue reference information." },
];

export function staffRoleLabel(role: Role | null | undefined): string {
  return STAFF_ROLES.find((option) => option.value === role?.code)?.label ?? role?.name ?? "No role assigned";
}
