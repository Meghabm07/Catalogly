import { Router } from "express";
import { productController } from "../controllers/product.controller.js";
import { validateParams } from "../middleware/validate.middleware.js";
import { CategoryParamsSchema } from "../validations/category.validation.js";

export const categoryRoutes = Router();

categoryRoutes.get("/", productController.categories);
categoryRoutes.get(
  "/:category/products",
  validateParams(CategoryParamsSchema),
  productController.productsInCategory,
);
