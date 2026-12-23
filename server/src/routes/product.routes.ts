import { Router } from "express";
import { productController } from "../controllers/product.controller.js";
import { validateParams } from "../middleware/validate.middleware.js";
import { ProductIdParamsSchema } from "../validations/product.validation.js";

export const productRoutes = Router();

productRoutes.get("/featured", productController.featured);
productRoutes.get("/search", productController.search);
productRoutes.get(
  "/:id",
  validateParams(ProductIdParamsSchema),
  productController.byId,
);
