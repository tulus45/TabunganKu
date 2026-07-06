import { Router } from "express";
import * as userController from "../controllers/user.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);
router.get("/teachers", userController.listTeachers);
router.post("/teachers", userController.createTeacher);
router.put("/teachers/:id", userController.updateTeacher);
router.delete("/teachers/:id", userController.deleteTeacher);
router.get("/parents", userController.listParents);
router.post("/parents", userController.createParent);
router.put("/parents/:id", userController.updateParent);
router.post("/:id/reset-password", userController.resetPassword);

export default router;

