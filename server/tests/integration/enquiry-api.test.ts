import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../../src/app.js";
import { SmtpEmailProvider } from "../../src/providers/email/smtp-email.provider.js";

const validEnquiry = {
  productId: 8,
  name: "Alex Customer",
  email: "alex@example.com",
  phone: "+1 (555) 123-4567",
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("product enquiry API", () => {
  it("sends a validated enquiry and responds only after delivery succeeds", async () => {
    const send = vi
      .spyOn(SmtpEmailProvider.prototype, "send")
      .mockResolvedValue();

    const result = await request(createApp())
      .post("/api/enquiries")
      .send(validEnquiry);

    expect(result.status).toBe(201);
    expect(result.body).toEqual({ message: "Enquiry sent successfully." });
    expect(send).toHaveBeenCalledWith({
      subject: "Product enquiry #8",
      text: [
        "Product ID: 8",
        "Name: Alex Customer",
        "Email: alex@example.com",
        "Phone: +1 (555) 123-4567",
      ].join("\n"),
      replyTo: "alex@example.com",
    });
  });

  it("rejects invalid fields without sending an email", async () => {
    const send = vi.spyOn(SmtpEmailProvider.prototype, "send");
    const app = createApp();
    const invalidRequests = [
      { ...validEnquiry, productId: 0 },
      { ...validEnquiry, productId: "8" },
      { ...validEnquiry, name: "   " },
      { ...validEnquiry, email: "not-an-email" },
      { ...validEnquiry, phone: "123" },
      { ...validEnquiry, phone: "abc defg" },
      { ...validEnquiry, phone: "234234234232342342324234" },
    ];

    for (const body of invalidRequests) {
      const result = await request(app).post("/api/enquiries").send(body);
      expect(result.status).toBe(400);
    }

    expect(send).not.toHaveBeenCalled();
  });

  it("rejects phone numbers longer than 15 digits", async () => {
    const send = vi.spyOn(SmtpEmailProvider.prototype, "send");

    const result = await request(createApp())
      .post("/api/enquiries")
      .send({
        ...validEnquiry,
        phone: "234234234232342342324234",
      });

    expect(result.status).toBe(400);
    expect(result.body.error.message).toContain(
      "Phone number cannot exceed 15 digits.",
    );
    expect(send).not.toHaveBeenCalled();
  });

  it("returns an error when email delivery fails", async () => {
    vi.spyOn(SmtpEmailProvider.prototype, "send").mockRejectedValue(
      new Error("SMTP connection refused"),
    );

    const result = await request(createApp())
      .post("/api/enquiries")
      .send(validEnquiry);

    expect(result.status).toBe(500);
    expect(result.body.error).toEqual({
      status: 500,
      message: "Internal server error",
    });
  });
});
