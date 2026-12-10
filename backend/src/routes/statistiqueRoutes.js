import express from "express";
import { parSecteur } from "../controllers/statistiqueController.js";
import { authenticate, authorize } from "../middlewares/auth.js";

const router = express.Router();

router.get("/secteurs", authenticate, authorize("client"), parSecteur);

export default router;