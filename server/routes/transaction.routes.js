import { Router } from "express";
import * as transactionController from "../controllers/transaction.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);
router.get("/", transactionController.listTransactions);
router.post("/deposit", transactionController.createDeposit);
router.post("/withdraw", transactionController.createWithdraw);
router.post("/correction", transactionController.createCorrection);

export default router;

