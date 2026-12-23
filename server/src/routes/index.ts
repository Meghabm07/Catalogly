import { Router } from "express";
import { categoryRoutes } from "./category.routes.js";
import { productRoutes } from "./product.routes.js";

export const apiRouter = Router();

apiRouter.use("/products", productRoutes);
apiRouter.use("/categories", categoryRoutes);
