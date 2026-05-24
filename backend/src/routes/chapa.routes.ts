import { Router } from "express";
import {
  getBanks,
  getPlans,
  initializePayment,
  paymentCallback,
  paymentReturn,
  verifyPayment,
} from "../controllers/chapa.controller";

const router = Router();

router.get("/plans", getPlans);
router.get("/banks", getBanks);
router.post("/payments/initialize", initializePayment);
router.post("/payments/verify", verifyPayment);
router.get("/payments/verify/:tx_ref", verifyPayment);
router.get("/payments/return", paymentReturn);
router.post("/webhook", paymentCallback);

export default router;
