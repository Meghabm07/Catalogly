import { rateLimit } from "express-rate-limit";

export function createEnquiryRateLimit() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        status: 429,
        message: "Too many enquiries. Please try again later.",
      },
    },
  });
}
