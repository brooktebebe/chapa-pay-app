import { Request, Response } from "express";
import { HttpException, InitializeOptions } from "chapa-nodejs";
import { chapa, chapaConfig } from "../config/chapa.config";
import {
  getAllPlans,
  PlanValidationError,
  resolvePlan,
} from "../constants/plans";
import { buildCustomization, formatHttpException } from "../utils/chapa-errors";

function handleError(error: unknown, res: Response): void {
  if (error instanceof PlanValidationError) {
    res.status(error.status).json({ message: error.message });
    return;
  }
  if (error instanceof HttpException) {
    let message = formatHttpException(error);

    if (message === "Invalid transaction reference") {
      message =
        "Invalid transaction reference. Use the merchant tx_ref from initialize (e.g. TX-...), not the Chapa reference (AP...) from the dashboard.";
    }

    res.status(error.status).json({ message });
    return;
  }
  if (error instanceof Error) {
    res.status(500).json({ message: error.message });
    return;
  }
  res.status(500).json({ message: "An unexpected error occurred." });
}

export function getPlans(_req: Request, res: Response): void {
  res.json({ plans: getAllPlans() });
}

export async function getBanks(req: Request, res: Response): Promise<void> {
  try {
    const banks = await chapa.getBanks();
    res.json(banks);
  } catch (error) {
    handleError(error, res);
  }
}

export async function initializePayment(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      first_name,
      last_name,
      email,
      phone_number,
      plan: planId,
      tx_ref,
      callback_url,
      return_url,
    } = req.body;

    if (!first_name || !last_name || !email) {
      res.status(400).json({
        message: "first_name, last_name, and email are required.",
      });
      return;
    }

    const plan = resolvePlan(planId);
    const merchantTxRef = tx_ref ?? chapa.genTxRef();

    const phone =
      typeof phone_number === "string" ? phone_number.trim() : "";

    const options: InitializeOptions = {
      first_name: String(first_name).trim(),
      last_name: String(last_name).trim(),
      email: String(email).trim(),
      ...(phone ? { phone_number: phone } : {}),
      currency: chapaConfig.defaultCurrency,
      amount: String(plan.amount),
      tx_ref: merchantTxRef,
      ...(callback_url && { callback_url }),
      ...(return_url && { return_url }),
      customization: buildCustomization(plan),
    };

    const payment = await chapa.initialize(options);
    res.status(201).json({
      ...payment,
      tx_ref: merchantTxRef,
      plan: plan.id,
      plan_label: plan.label,
      amount: plan.amount,
      currency: chapaConfig.defaultCurrency,
    });
  } catch (error) {
    handleError(error, res);
  }
}

export async function verifyPayment(req: Request, res: Response): Promise<void> {
  try {
    const txRef =
      (req.body?.tx_ref as string | undefined) ??
      (req.params.tx_ref as string | undefined);

    if (!txRef) {
      res.status(400).json({ message: "tx_ref is required." });
      return;
    }

    const verification = await chapa.verify({ tx_ref: txRef });
    res.json(verification);
  } catch (error) {
    handleError(error, res);
  }
}

export function paymentReturn(req: Request, res: Response): void {
  const txRef =
    (req.query.tx_ref as string | undefined) ??
    (req.query.trx_ref as string | undefined);
  const refId = req.query.ref_id as string | undefined;

  res.json({
    message:
      "Payment return received. Verify using the merchant tx_ref (not ref_id).",
    tx_ref: txRef ?? null,
    ref_id: refId ?? null,
  });
}

export function paymentCallback(req: Request, res: Response): void {
  // Chapa sends webhook as POST with body, but might have query params depending on setup
  const body = req.body || {};
  const query = req.query || {};

  const txRef = query.trx_ref || query.tx_ref || body.trx_ref || body.tx_ref;
  const refId = query.ref_id || body.ref_id;
  const status = query.status || body.status;

  // Real world: verify the `chapa-signature` header here!

  res.json({
    message: "Callback received. Verify with tx_ref to confirm payment.",
    tx_ref: (txRef as string) ?? null,
    ref_id: (refId as string) ?? null,
    status: (status as string) ?? null,
  });
}
