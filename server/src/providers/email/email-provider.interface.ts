export interface EmailMessage {
  subject: string;
  text: string;
  replyTo?: string;
}

export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}
