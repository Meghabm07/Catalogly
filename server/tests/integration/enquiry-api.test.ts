import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../../src/app.js";
import { SmtpEmailProvider } from "../../src/providers/email/smtp-email.provider.js";

const product = {
  id: 8,
  title: "Classic shirt",
  description: "A classic shirt.",
  price: 29.99,
  image: "https://example.test/classic-shirt.jpg",
  category: "clothing",
  rating: { rate: 4.2, count: 120 },
};

const validEnquiry = {
  productId: 8,
  name: "Alex Customer",
  email: "alex@example.com",
  phone: "+1 (555) 123-4567",
  message: "I would like to know more about this product.",
};

function productResponse(status = 200) {
  return new Response(JSON.stringify(product), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>(async () => productResponse()),
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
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
        "Product: Classic shirt",
        "Product ID: 8",
        "Name: Alex Customer",
        "Email: alex@example.com",
        "Phone: +1 (555) 123-4567",
        "Message: I would like to know more about this product.",
      ].join("\n"),
      replyTo: "alex@example.com",
    });
  });

  it("accepts an omitted phone number and includes the message in the email", async () => {
    const send = vi
      .spyOn(SmtpEmailProvider.prototype, "send")
      .mockResolvedValue();

    const result = await request(createApp())
      .post("/api/enquiries")
      .send({ ...validEnquiry, phone: "" });

    expect(result.status).toBe(201);
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        text: expect.stringContaining(
          "Phone: Not provided\nMessage: I would like to know more about this product.",
        ),
      }),
    );
  });

  it("returns not found without sending email when the product does not exist", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async () => productResponse(404)),
    );
    const send = vi.spyOn(SmtpEmailProvider.prototype, "send");

    const result = await request(createApp())
      .post("/api/enquiries")
      .send({ ...validEnquiry, productId: 999 });

    expect(result.status).toBe(404);
    expect(result.body.error.message).toBe("Product not found");
    expect(send).not.toHaveBeenCalled();
  });

  it("limits enquiries to five requests per IP in a 15-minute window", async () => {
    const send = vi
      .spyOn(SmtpEmailProvider.prototype, "send")
      .mockResolvedValue();
    const app = createApp();
    const results = [];

    for (let attempt = 0; attempt < 6; attempt += 1) {
      results.push(
        await request(app).post("/api/enquiries").send(validEnquiry),
      );
    }

    expect(results.slice(0, 5).map((result) => result.status)).toEqual([
      201, 201, 201, 201, 201,
    ]);
    expect(results[5].status).toBe(429);
    expect(results[5].body.error.message).toBe(
      "Too many enquiries. Please try again later.",
    );
    expect(send).toHaveBeenCalledTimes(5);
  });

  it("rejects invalid fields without sending an email", async () => {
    const send = vi.spyOn(SmtpEmailProvider.prototype, "send");
    const invalidRequests = [
      { ...validEnquiry, productId: 0 },
      { ...validEnquiry, productId: "8" },
      { ...validEnquiry, name: "   " },
      { ...validEnquiry, email: "not-an-email" },
      { ...validEnquiry, message: "   " },
      { ...validEnquiry, message: "x".repeat(2001) },
      { ...validEnquiry, phone: "123" },
      { ...validEnquiry, phone: "abc defg" },
      { ...validEnquiry, phone: "234234234232342342324234" },
    ];

    for (const body of invalidRequests) {
      const result = await request(createApp())
        .post("/api/enquiries")
        .send(body);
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
