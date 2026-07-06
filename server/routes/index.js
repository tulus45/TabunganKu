import { Router } from "express";
import authRoutes from "./auth.routes.js";
import passwordRoutes from "./password.routes.js";
import schoolRoutes from "./school.routes.js";
import classRoutes from "./class.routes.js";
import userRoutes from "./user.routes.js";
import teacherClassRoutes from "./teacher-class.routes.js";
import studentRoutes from "./student.routes.js";
import parentStudentRoutes from "./parent-student.routes.js";
import transactionRoutes from "./transaction.routes.js";
import reportRoutes from "./report.routes.js";
import adRoutes from "./ad.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, message: "TabunganKu API sehat" });
});

router.use("/auth", authRoutes);
router.use("/password", passwordRoutes);
router.use("/schools", schoolRoutes);
router.use("/classes", classRoutes);
router.use("/users", userRoutes);
router.use("/teacher-classes", teacherClassRoutes);
router.use("/students", studentRoutes);
router.use("/parent-students", parentStudentRoutes);
router.use("/transactions", transactionRoutes);
router.use("/reports", reportRoutes);
router.use("/ads-settings", adRoutes);

export default router;

