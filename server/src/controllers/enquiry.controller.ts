import type { RequestHandler } from "express";
import { loadAppConfig } from "../config/app.config.js";
import { SmtpEmailProvider } from "../providers/email/smtp-email.provider.js";
import { enquirySchema } from "../validations/enquiry.validation.js";

const create: RequestHandler = async (req, res) => {
  const enquiry = enquirySchema.parse(req.body);
  const config = loadAppConfig();
  const emailSender = new SmtpEmailProvider(config);

  await emailSender.send({
    subject: `Product enquiry #${enquiry.productId}`,
    text: [
      `Product ID: ${enquiry.productId}`,
      `Name: ${enquiry.name}`,
      `Email: ${enquiry.email}`,
      `Phone: ${enquiry.phone}`,
    ].join("\n"),
    replyTo: enquiry.email,
  });

  res.status(201).json({ message: "Enquiry sent successfully." });
};

export const enquiryController = { create };
