import express from "express";
import { list, create, update } from "../controllers/siteController.js";
import { authenticate, authorize } from "../middlewares/auth.js";

const router = express.Router();

router.use(authenticate, authorize("client"));

router.get("/", list);
router.post("/", create);
router.patch("/:id", update);

export default router;