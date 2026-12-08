import express from "express";
import { list } from "../controllers/secteurController.js";
import { authenticate, authorize } from "../middlewares/auth.js";

const router = express.Router();

router.get("/", authenticate, authorize("client"), list);

export default router;