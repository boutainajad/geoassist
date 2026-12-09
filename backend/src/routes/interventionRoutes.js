import express from "express";
import * as controller from "../controllers/interventionController.js";
import { authenticate, authorize } from "../middlewares/auth.js";

const router = express.Router();

router.use(authenticate);

router.get("/", controller.list);
router.post("/", authorize("client"), controller.create);
router.get("/proches", authorize("technicien"), controller.proches);
router.get("/:id", controller.getById);

export default router;