/**
 * What an application must have before it can leave a stage. One place, used
 * by the Update status options and by the API guard (the mock API here).
 *
 * Today: the application fee. A stage 1 fee blocks the move to stage 2; a
 * stage 2 fee blocks the move to stage 3. Paid is the only status that clears it.
 */
import { WORKFLOW } from "config/workflow.generated";
import { normalizeFeeRequirement, type ApplicationFeeRequirement } from "features/applications/application-fee/applicationFeeRequirement";

export const FEE_NOT_PAID = "Application fee not paid yet.";

// Keyed by code and by name: the Update status options only carry the name.
const STATUS_STAGE = new Map<string, { stage: number; advances: boolean }>(
  WORKFLOW.flatMap((stage) =>
    stage.statuses.flatMap((status) => {
      const value = { stage: stage.order, advances: status.advancesStage };
      return [[status.code, value] as const, [status.name, value] as const];
    }),
  ),
);

/** Does moving to this status (code or name) take the application out of `stage`? */
export function leavesStage(target: string, stage: number): boolean {
  const targetStage = STATUS_STAGE.get(target);
  if (!targetStage) return false;
  return targetStage.stage > stage || (targetStage.stage === stage && targetStage.advances);
}

export interface RequirementApplication {
  application_fee?: Partial<ApplicationFeeRequirement> | null;
}

/** Why the application can't move to this status (code or name), or null when it can. */
export function stageMoveBlock(application: RequirementApplication | null | undefined, target: string): string | null {
  const fee = normalizeFeeRequirement(application?.application_fee);
  if (!fee.required || fee.stage == null || fee.status === "paid") return null;
  return leavesStage(target, fee.stage) ? FEE_NOT_PAID : null;
}
