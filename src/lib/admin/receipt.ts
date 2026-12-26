"use server";

import { z } from "zod";
import { getAdminAuthState } from "./auth";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { getSiteSettings } from "@/lib/content-fetch";
import { buildDonationThankYouEmail } from "@/lib/email-templates";
import { getResendConfig, createResendClient } from "@/lib/resend";

export async function mailVerifiedReceipt(id: string) {
  const auth = await getAdminAuthState();
  if (!auth.user || !auth.isAdmin || (auth.role !== "owner" && auth.role !== "admin")) return false;
  if (!z.string().uuid().safeParse(id).success) return false;
  const db = await createSupabaseAuthServerClient();
  const { apiKey, fromEmail, toEmail } = getResendConfig();
  const resend = createResendClient(apiKey);
  if (!db || !resend || !fromEmail) return false;

  const { data, error } = await db.from("donation_inquiries").select("*")
    .eq("id", id).eq("status", "verified").single();
  if (error || !data?.receipt_number || !data.verified_at) return false;
  const lang = data.language === "hi" ? "hi" : "en";
  const mail = buildDonationThankYouEmail({
    name: data.name, purpose: data.purpose, amount: String(data.amount),
    paymentMethod: data.payment_method === "upi" ? "UPI" : "Bank transfer",
    receiptNumber: data.receipt_number, createdAt: new Date(data.verified_at),
    message: "UTR: " + data.utr, lang, siteSettings: await getSiteSettings(lang),
  });
  const sent = await resend.emails.send({
    from: fromEmail, to: [data.email], replyTo: toEmail,
    subject: mail.subject, html: mail.html, text: mail.text, attachments: mail.attachments,
  }, { idempotencyKey: "receipt/" + id });
  return !sent.error;
}
