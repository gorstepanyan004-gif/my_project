import express from "express";
import upload from "../middleware/upload.js";
import authAdmin from "../middleware/authAdmin.js";

import {
    createProduct,
    getProducts,
    updateProduct,
    deleteProduct
} from "../controllers/productController.js";

const router = express.Router();

router.get("/", getProducts);
router.post("/", authAdmin, upload.single("image"), createProduct);
router.put("/:id", authAdmin, upload.single("image"), updateProduct);
router.delete("/:id", authAdmin, deleteProduct);

export default router;
