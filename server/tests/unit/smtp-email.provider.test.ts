import type { SendMailOptions } from "nodemailer";
import { describe, expect, it, vi } from "vitest";
import { SmtpEmailProvider } from "../../src/providers/email/smtp-email.provider.js";

const config = {
  smtpHost: "localhost",
  smtpPort: 1025,
  salesInbox: "sales@example.test",
};

describe("SmtpEmailProvider", () => {
  it("sends a message to the configured sales inbox", async () => {
    let sentOptions: SendMailOptions | undefined;
    const sendMail = vi.fn(async (options: SendMailOptions) => {
      sentOptions = options;
    });
    const provider = new SmtpEmailProvider(config, sendMail);

    await provider.send({
      subject: "Product enquiry",
      text: "Please contact me about product 1.",
      replyTo: "customer@example.test",
    });

    expect(sendMail).toHaveBeenCalledOnce();
    expect(sentOptions).toEqual({
      from: "sales@example.test",
      to: "sales@example.test",
      subject: "Product enquiry",
      text: "Please contact me about product 1.",
      replyTo: "customer@example.test",
    });
  });

  it("propagates SMTP delivery failures to the caller", async () => {
    const deliveryError = new Error("SMTP connection refused");
    const sendMail = vi.fn(async (_options: SendMailOptions) => {
      throw deliveryError;
    });
    const provider = new SmtpEmailProvider(config, sendMail);

    await expect(
      provider.send({ subject: "Product enquiry", text: "Message" }),
    ).rejects.toBe(deliveryError);
  });
});
