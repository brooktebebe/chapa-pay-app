import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PLAN_KEY, TX_REF_KEY, verifyPayment, VerifyPaymentResponse } from "../api";

const PENDING_RETRIES = 5;
const PENDING_RETRY_MS = 2000;

export default function PaymentReturn() {
  const [searchParams] = useSearchParams();
  const [txRef, setTxRef] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerifyPaymentResponse | null>(null);
  const [planLabel, setPlanLabel] = useState<string | null>(null);
  const verifyStarted = useRef(false);

  const runVerify = useCallback(async (ref: string) => {
    setLoading(true);
    setError(null);
    setResult(null);

    for (let attempt = 0; attempt < PENDING_RETRIES; attempt++) {
      try {
        const data = await verifyPayment(ref);

        if (data.data?.status === "success") {
          setResult(data);
          localStorage.removeItem(TX_REF_KEY);
          localStorage.removeItem(PLAN_KEY);
          setLoading(false);
          return;
        }

        if (data.data?.status === "pending" && attempt < PENDING_RETRIES - 1) {
          await new Promise((r) => setTimeout(r, PENDING_RETRY_MS));
          continue;
        }

        setResult(data);
        setLoading(false);
        return;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Verification failed.");
        setLoading(false);
        return;
      }
    }
  }, []);

  useEffect(() => {
    if (verifyStarted.current) return;
    verifyStarted.current = true;

    const fromUrl =
      searchParams.get("trx_ref") ?? searchParams.get("tx_ref") ?? "";
    const fromStorage = localStorage.getItem(TX_REF_KEY) ?? "";
    const ref = (fromUrl || fromStorage).trim();

    if (!ref) {
      setError("No transaction reference found. Start a new payment from the home page.");
      setLoading(false);
      return;
    }

    setTxRef(ref);
    setPlanLabel(localStorage.getItem(PLAN_KEY));
    runVerify(ref);
  }, [searchParams, runVerify]);

  const paymentStatus = result?.data?.status;
  const isSuccess = paymentStatus === "success";
  const isPending = paymentStatus === "pending";

  return (
    <section className="card">
      {loading && (
        <>
          <h2>Confirming payment…</h2>
          <p className="hint">Please wait while we register your payment.</p>
          <div className="spinner" aria-hidden />
        </>
      )}

      {!loading && isSuccess && (
        <>
          <div className="success-banner">
            <span className="success-icon" aria-hidden>
              ✓
            </span>
            <div>
              <h2>Payment registered successfully</h2>
              <p>Your payment has been confirmed and recorded.</p>
            </div>
          </div>
          {result?.data && (
            <div className="result success">
              <ul>
                {planLabel && <li>Membership: {planLabel}</li>}
                <li>
                  {result.data.first_name} {result.data.last_name}
                </li>
                <li>{result.data.email}</li>
                <li>
                  {result.data.currency} {result.data.amount}
                </li>
                <li>
                  Reference: <code>{result.data.tx_ref}</code>
                </li>
              </ul>
            </div>
          )}
        </>
      )}

      {!loading && !isSuccess && (
        <>
          <h2>Payment return</h2>
          {!isPending && !error && (
            <p className="hint">We could not confirm your payment yet.</p>
          )}
          {isPending && (
            <p className="hint">
              Payment is still pending. It may take a moment to complete on
              Chapa&apos;s side.
            </p>
          )}
        </>
      )}

      {txRef && !isSuccess && (
        <div className="ref-box">
          <span className="ref-label">Merchant tx_ref</span>
          <code>{txRef}</code>
        </div>
      )}

      {error && <p className="error">{error}</p>}

      {!loading && result && !isSuccess && (
        <div className={`result ${isPending ? "pending" : "failed"}`}>
          <strong>Status: {paymentStatus ?? result.status}</strong>
        </div>
      )}

      {!loading && (
        <div className="actions">
          {(error || isPending) && txRef && (
            <button
              type="button"
              onClick={() => runVerify(txRef)}
              className="btn primary"
            >
              Try again
            </button>
          )}
          <Link to="/" className="btn secondary">
            {isSuccess ? "Make another payment" : "Back to home"}
          </Link>
        </div>
      )}
    </section>
  );
}
