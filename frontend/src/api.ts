const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export const TX_REF_KEY = "chapa_tx_ref";
export const PLAN_KEY = "chapa_plan";

export type PlanId = "student" | "worker" | "member";

export interface Plan {
  id: PlanId;
  label: string;
  amount: number;
}

export interface InitializePaymentBody {
  first_name: string;
  last_name: string;
  email: string;
  phone_number?: string;
  plan: PlanId;
}

export interface InitializePaymentResponse {
  message: string;
  status: string;
  tx_ref: string;
  plan: PlanId;
  plan_label: string;
  amount: number;
  currency: string;
  data?: {
    checkout_url: string;
  };
}

export interface VerifyPaymentResponse {
  message: string;
  status: string;
  data?: {
    status: string;
    tx_ref: string;
    amount: string;
    currency: string;
    first_name: string;
    last_name: string;
    email: string;
  };
}

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string };
    return body.message ?? res.statusText;
  } catch {
    return res.statusText;
  }
}

export async function fetchPlans(): Promise<Plan[]> {
  const res = await fetch(`${API_URL}/api/chapa/plans`);
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  const data = (await res.json()) as { plans: Plan[] };
  return data.plans;
}

export async function initializePayment(
  body: InitializePaymentBody
): Promise<InitializePaymentResponse> {
  const res = await fetch(`${API_URL}/api/chapa/payments/initialize`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(await parseError(res));
  }

  return res.json() as Promise<InitializePaymentResponse>;
}

export async function verifyPayment(
  tx_ref: string
): Promise<VerifyPaymentResponse> {
  const res = await fetch(`${API_URL}/api/chapa/payments/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tx_ref }),
  });

  if (!res.ok) {
    throw new Error(await parseError(res));
  }

  return res.json() as Promise<VerifyPaymentResponse>;
}
