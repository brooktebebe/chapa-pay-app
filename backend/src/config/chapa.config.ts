import { Chapa } from "chapa-nodejs";

const secretKey = process.env.CHAPA_PRIVATE_KEY;

if (!secretKey) {
  throw new Error("CHAPA_PRIVATE_KEY is not set in environment variables.");
}

const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:5173";

export const chapaConfig = {
  secretKey,
  
  frontendUrl,
  defaultCurrency: "ETB",
};

export const chapa = new Chapa({
  secretKey: chapaConfig.secretKey,
});
