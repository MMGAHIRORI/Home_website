import { Resend } from "resend";

import { settings } from "@/lib/site";

export const DEFAULT_RESEND_FROM =
  "Maharshi Mangal Giri Ashram <onboarding@resend.dev>";

export interface ResendConfig {
  apiKey: string;
  fromEmail: string;
  toEmail: string;
  isSandboxSender: boolean;
}

export function getResendConfig(): ResendConfig {
  const apiKey =
    process.env.RESEND_API_KEY?.trim() ||
    process.env.RESEND_KEY?.trim() ||
    "";

  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    process.env.RESEND_FROM_EMAIL?.trim() ||
    process.env.MAIL_FROM?.trim() ||
    DEFAULT_RESEND_FROM;

  const toEmail =
    process.env.CONTACT_TO_EMAIL?.trim() ||
    process.env.RESEND_TO_EMAIL?.trim() ||
    settings.email;

  return {
    apiKey,
    fromEmail,
    toEmail,
    isSandboxSender: fromEmail.toLowerCase().includes("onboarding@resend.dev"),
  };
}

export function createResendClient(apiKey: string): Resend | null {
  return apiKey ? new Resend(apiKey) : null;
}

export function classifyResendError(message: string): "sandbox_restriction" | "failed" {
  const lower = message.toLowerCase();
  if (
    lower.includes("verify a domain") ||
    lower.includes("only send testing emails") ||
    lower.includes("not verified")
  ) {
    return "sandbox_restriction";
  }
  return "failed";
}
