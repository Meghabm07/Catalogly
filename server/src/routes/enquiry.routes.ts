import { Router } from "express";
import { enquiryController } from "../controllers/enquiry.controller.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { enquirySchema } from "../validations/enquiry.validation.js";

export const enquiryRoutes = Router();

enquiryRoutes.post("/", validateBody(enquirySchema), enquiryController.create);
