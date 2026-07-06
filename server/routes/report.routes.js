import { Router } from "express";
import * as reportController from "../controllers/report.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);
router.get("/class/:classId", reportController.getClassReport);
router.get("/school", reportController.getSchoolReport);
router.get("/export/class/:classId", reportController.exportClassReport);
router.get("/export/school", reportController.exportSchoolReport);

export default router;

