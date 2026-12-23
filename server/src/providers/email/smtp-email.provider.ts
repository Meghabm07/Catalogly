import { createTransport } from "nodemailer";
import type { SendMailOptions } from "nodemailer";
import type { AppConfig } from "../../config/app.config.js";
import type { EmailMessage, EmailSender } from "./email-provider.interface.js";

type SmtpConfig = Pick<AppConfig, "smtpHost" | "smtpPort" | "salesInbox">;
type SendMail = (options: SendMailOptions) => Promise<unknown>;

export class SmtpEmailProvider implements EmailSender {
  private readonly sendMail: SendMail;
  private readonly salesInbox: string;

  constructor(config: SmtpConfig, sendMail?: SendMail) {
    this.salesInbox = config.salesInbox;

    if (sendMail) {
      this.sendMail = sendMail;
      return;
    }

    const transport = createTransport({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: false,
    });

    this.sendMail = async (options) => {
      await transport.sendMail(options);
    };
  }

  async send(message: EmailMessage): Promise<void> {
    await this.sendMail({
      from: this.salesInbox,
      to: this.salesInbox,
      subject: message.subject,
      text: message.text,
      ...(message.replyTo ? { replyTo: message.replyTo } : {}),
    });
  }
}
