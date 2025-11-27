import express from "express";
import authAdmin from "../middleware/authAdmin.js";
import { adminGetOrders } from "../controllers/orderController.js";

const router = express.Router();

router.get("/", authAdmin, adminGetOrders);

export default router;
