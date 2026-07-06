import { Router } from "express";
import * as teacherClassController from "../controllers/teacher-class.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);
router.get("/", teacherClassController.listTeacherClasses);
router.post("/", teacherClassController.createTeacherClass);
router.put("/:id", teacherClassController.updateTeacherClass);
router.delete("/:id", teacherClassController.deleteTeacherClass);

export default router;
