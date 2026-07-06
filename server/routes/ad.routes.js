import { Router } from "express";
import * as adController from "../controllers/ad.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);
router.get("/", adController.getAdSettings);
router.put("/", adController.saveAdSettings);

export default router;

