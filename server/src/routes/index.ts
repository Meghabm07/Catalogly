import { Router } from "express";
import { categoryRoutes } from "./category.routes.js";
import { enquiryRoutes } from "./enquiry.routes.js";
import { productRoutes } from "./product.routes.js";

export const apiRouter = Router();

apiRouter.use("/products", productRoutes);
apiRouter.use("/categories", categoryRoutes);
apiRouter.use("/enquiries", enquiryRoutes);
