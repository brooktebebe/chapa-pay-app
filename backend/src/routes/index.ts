import { Router } from "express";
import chapaRoutes from "./chapa.routes";

const router = Router();

router.use("/chapa", chapaRoutes);

export default router;
