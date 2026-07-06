import { Router } from "express";
import * as studentController from "../controllers/student.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);
router.post("/", studentController.createParentStudent);
router.get("/", studentController.listParentStudents);

export default router;

