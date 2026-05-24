import { HttpException } from "chapa-nodejs";
import { Plan } from "../constants/plans";

/** Chapa allows only letters, numbers, hyphens, underscores, spaces, dots. Max 16 chars for title. */
export function buildCustomization(plan: Plan): {
  title: string;
  description: string;
} {
  const title = plan.label.slice(0, 16);
  const description = `${plan.id}_etb_${plan.amount}`.replace(/[^a-zA-Z0-9._ -]/g, "");
  return { title, description };
}

export function formatChapaMessage(message: unknown): string {
  if (typeof message === "string") {
    return message;
  }
  if (message && typeof message === "object") {
    const parts: string[] = [];
    for (const [field, errors] of Object.entries(
      message as Record<string, unknown>
    )) {
      if (Array.isArray(errors)) {
        parts.push(`${field}: ${errors.join(", ")}`);
      } else if (typeof errors === "string") {
        parts.push(`${field}: ${errors}`);
      }
    }
    if (parts.length > 0) {
      return parts.join("; ");
    }
  }
  return "Chapa validation failed. Check your request fields.";
}

export function formatHttpException(error: HttpException): string {
  if (error.message === "[object Object]") {
    return "Chapa validation failed. Check phone (09/07xxxxxxxx), email, and payment details.";
  }
  return error.message;
}
