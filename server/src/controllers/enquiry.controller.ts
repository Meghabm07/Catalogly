import type { RequestHandler } from "express";
import { loadAppConfig } from "../config/app.config.js";
import { SmtpEmailProvider } from "../providers/email/smtp-email.provider.js";
import { FakeStoreProductRepository } from "../providers/product/fake-store.provider.js";
import { HttpError } from "../utils/http-error.js";
import { enquirySchema } from "../validations/enquiry.validation.js";

const create: RequestHandler = async (req, res) => {
  const enquiry = enquirySchema.parse(req.body);
  const config = loadAppConfig();
  const productRepository = new FakeStoreProductRepository(
    config.productsApiBaseUrl,
  );
  const product = await productRepository.findById(enquiry.productId);
  if (!product) {
    throw new HttpError(404, "Product not found");
  }

  const emailSender = new SmtpEmailProvider(config);

  await emailSender.send({
    subject: `Product enquiry #${enquiry.productId}`,
    text: [
      `Product: ${product.title}`,
      `Product ID: ${enquiry.productId}`,
      `Name: ${enquiry.name}`,
      `Email: ${enquiry.email}`,
      `Phone: ${enquiry.phone || "Not provided"}`,
      `Message: ${enquiry.message}`,
    ].join("\n"),
    replyTo: enquiry.email,
  });

  res.status(201).json({ message: "Enquiry sent successfully." });
};

export const enquiryController = { create };
