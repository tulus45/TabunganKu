import { Router } from "express";
import * as studentController from "../controllers/student.controller.js";
import * as transactionController from "../controllers/transaction.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);
router.get("/", studentController.listStudents);
router.post("/", studentController.createStudent);
router.get("/:id", studentController.getStudent);
router.put("/:id", studentController.updateStudent);
router.get("/:id/balance", transactionController.getStudentBalance);
router.get("/:id/transactions", transactionController.getStudentTransactions);

export default router;

