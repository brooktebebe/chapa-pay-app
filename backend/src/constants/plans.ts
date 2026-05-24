export type PlanId = "student" | "worker" | "member";

export interface Plan {
  id: PlanId;
  label: string;
  amount: number;
}

export const PLANS: Record<PlanId, Plan> = {
  student: { id: "student", label: "Student", amount: 500 },
  worker: { id: "worker", label: "Worker", amount: 2000 },
  member: { id: "member", label: "Member", amount: 1000 },
};

export const PLAN_IDS = Object.keys(PLANS) as PlanId[];

export function getAllPlans(): Plan[] {
  return PLAN_IDS.map((id) => PLANS[id]);
}

export function isPlanId(value: unknown): value is PlanId {
  return typeof value === "string" && value in PLANS;
}

export function resolvePlan(planId: unknown): Plan {
  if (!isPlanId(planId)) {
    throw new PlanValidationError(
      `Invalid plan. Must be one of: ${PLAN_IDS.join(", ")}.`
    );
  }
  return PLANS[planId];
}

export class PlanValidationError extends Error {
  status = 400;
  constructor(message: string) {
    super(message);
    this.name = "PlanValidationError";
  }
}
