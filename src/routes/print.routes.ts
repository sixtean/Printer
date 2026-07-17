import { Router } from "express";
import { PrintController } from "../controllers/print.controller";

const router = Router();
const controller = new PrintController();

router.get("/status", controller.status);
router.post("/print", controller.print);
router.post("/low-stock", controller.lowStock);

export default router;
