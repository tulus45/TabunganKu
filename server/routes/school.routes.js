import { Router } from "express";
import * as schoolController from "../controllers/school.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);
router.get("/", schoolController.listSchools);
router.post("/", schoolController.createSchool);
router.get("/:id", schoolController.getSchool);
router.post("/:id/admin-change-request", schoolController.submitAdminChangeRequest);
router.put("/:id", schoolController.updateSchool);
router.delete("/:id", schoolController.deleteSchool);

export default router;
