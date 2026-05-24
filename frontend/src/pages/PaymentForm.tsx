import { FormEvent, useEffect, useState } from "react";
import {
  fetchPlans,
  initializePayment,
  Plan,
  PlanId,
  PLAN_KEY,
  TX_REF_KEY,
} from "../api";

export default function PaymentForm() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanId>("student");

  useEffect(() => {
    fetchPlans()
      .then((data) => {
        setPlans(data);
        if (data.length > 0) {
          setSelectedPlan(data[0].id);
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load plans.");
      })
      .finally(() => setPlansLoading(false));
  }, []);

  const plan = plans.find((p) => p.id === selectedPlan) ?? plans[0];

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!plan) return;

    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);

    try {
      const phone = String(form.get("phone_number") ?? "").trim();
      const planId = String(form.get("plan")) as PlanId;

      const result = await initializePayment({
        first_name: String(form.get("first_name")),
        last_name: String(form.get("last_name")),
        email: String(form.get("email")),
        plan: planId,
        ...(phone ? { phone_number: phone } : {}),
      });

      if (!result.data?.checkout_url) {
        throw new Error("No checkout URL returned from Chapa.");
      }

      localStorage.setItem(TX_REF_KEY, result.tx_ref);
      localStorage.setItem(PLAN_KEY, result.plan_label);

      window.location.href = result.data.checkout_url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed.");
      setLoading(false);
    }
  }

  if (plansLoading) {
    return (
      <section className="card">
        <h2>Pay with Chapa</h2>
        <p className="hint">Loading membership options…</p>
        <div className="spinner" aria-hidden />
      </section>
    );
  }

  if (!plan) {
    return (
      <section className="card">
        <p className="error">No membership plans available.</p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Pay with Chapa</h2>
      <p className="hint">
        Choose your membership type. Price is set by the server when you pay.
      </p>

      <form onSubmit={handleSubmit} className="form">
        <fieldset className="plan-fieldset">
          <legend>Membership type</legend>
          <div className="plan-grid">
            {plans.map((p) => (
              <label
                key={p.id}
                className={`plan-option ${selectedPlan === p.id ? "selected" : ""}`}
              >
                <input
                  type="radio"
                  name="plan"
                  value={p.id}
                  checked={selectedPlan === p.id}
                  onChange={() => setSelectedPlan(p.id)}
                  required
                />
                <span className="plan-label">{p.label}</span>
                <span className="plan-price">ETB {p.amount.toLocaleString()}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="amount-summary">
          Total due: <strong>ETB {plan.amount.toLocaleString()}</strong>
        </div>

        <div className="row">
          <label>
            First name
            <input name="first_name" required placeholder="Test" />
          </label>
          <label>
            Last name
            <input name="last_name" required placeholder="User" />
          </label>
        </div>

        <label>
          Email
          <input
            name="email"
            type="email"
            required
            placeholder="you@gmail.com"
          />
        </label>

        <label>
          Phone <span className="optional">(optional, 09/07xxxxxxxx)</span>
          <input name="phone_number" placeholder="0912345678" />
        </label>

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={loading} className="btn primary">
          {loading
            ? "Redirecting to Chapa…"
            : `Pay ETB ${plan.amount.toLocaleString()}`}
        </button>
      </form>
    </section>
  );
}
