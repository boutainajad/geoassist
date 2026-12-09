import express from "express";
import * as controller from "../controllers/technicienController.js";
import { authenticate, authorize } from "../middlewares/auth.js";

const router = express.Router();

router.use(authenticate, authorize("technicien"));

router.patch("/me/position", controller.updatePosition);
router.patch("/me/disponibilite", controller.updateDisponibilite);

export default router;