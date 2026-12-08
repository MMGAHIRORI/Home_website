import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

import { getSiteSettings } from "@/lib/content-fetch";
import {
  buildDonationAdminEmail,
  buildDonationThankYouEmail,
} from "@/lib/email-templates";
import { createIpRateLimiter, getClientIp } from "@/lib/rate-limit";
import {
  classifyResendError,
  createResendClient,
  getResendConfig,
} from "@/lib/resend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const donateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().default(""),
  purpose: z.string().trim().min(2).max(160),
  amount: z
    .union([z.number(), z.string()])
    .optional()
    .refine(
      (val) => {
        if (val === undefined || String(val).trim() === "") return true;
        const numeric = Number(String(val).trim());
        return Number.isFinite(numeric) && numeric >= 1 && numeric <= 100_000_000;
      },
      { message: "Invalid offering amount" },
    ),
  paymentMethod: z.string().trim().max(80).optional().default(""),
  receiptNumber: z.string().trim().max(64).optional().default(""),
  message: z.string().trim().max(5000).optional().default(""),
  website: z.string().max(300).optional().default(""),
  lang: z.enum(["hi", "en"]).optional().default("hi"),
});

const isRateLimited = createIpRateLimiter(15 * 60 * 1000, 5);

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { ok: false, code: "rate_limited" },
      { status: 429 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "invalid_json" },
      { status: 400 },
    );
  }

  const parsed = donateSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, code: "validation_failed" },
      { status: 400 },
    );
  }

  const data = parsed.data;
  if (data.website.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      stored: false,
      adminEmailSent: false,
      thankYouEmailSent: false,
      thankYouEmailStatus: "not_configured",
    });
  }
  const normalizedAmount =
    data.amount !== undefined && String(data.amount).trim()
      ? String(Math.round(Number(String(data.amount).trim())))
      : undefined;
  const resolvedMessage =
    data.message.trim() ||
    `Donation submission: ${normalizedAmount ? `₹${normalizedAmount}` : "Amount unspecified"} (${data.purpose})`;

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    process.env.SUPABASE_URL?.trim();
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const { apiKey: resendKey, toEmail, fromEmail } = getResendConfig();

  const canStore = Boolean(supabaseUrl && supabaseServiceKey);
  const canAdminEmail = Boolean(resendKey && toEmail && fromEmail);
  const canThankYouEmail = Boolean(resendKey && fromEmail);

  if (!canStore && !canAdminEmail && !canThankYouEmail) {
    return NextResponse.json(
      { ok: false, code: "not_configured" },
      { status: 503 },
    );
  }

  let stored = false;

  if (canStore) {
    try {
      const supabase = createClient(supabaseUrl!, supabaseServiceKey!, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error } = await supabase.from("donation_inquiries").insert({
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        purpose: data.purpose,
        message: resolvedMessage,
        language: data.lang,
        source: "website",
      });
      if (error) {
        console.error("Donation inquiry Supabase insert failed:", error.message);
      } else {
        stored = true;
      }
    } catch (error) {
      console.error("Donation inquiry Supabase error:", error);
    }
  }

  const resend = createResendClient(resendKey);
  const siteSettings =
    (canAdminEmail || canThankYouEmail) && resend
      ? await getSiteSettings(data.lang)
      : null;

  const sendAdminEmail = async (): Promise<boolean> => {
    if (!canAdminEmail || !resend || !siteSettings) return false;
    try {
      const adminEmail = buildDonationAdminEmail({
        name: data.name,
        email: data.email,
        phone: data.phone,
        purpose: data.purpose,
        amount: normalizedAmount,
        paymentMethod: data.paymentMethod || undefined,
        receiptNumber: data.receiptNumber || undefined,
        message: resolvedMessage,
        lang: data.lang,
        siteSettings,
      });

      const { error } = await resend.emails.send({
        from: fromEmail,
        to: [toEmail],
        replyTo: data.email,
        subject: adminEmail.subject,
        html: adminEmail.html,
        attachments: adminEmail.attachments,
      });

      if (error) {
        console.error("Donation inquiry Resend error:", error.message);
        return false;
      }
      return true;
    } catch (error) {
      console.error("Donation inquiry email error:", error);
      return false;
    }
  };

  type ThankYouStatus = "sent" | "sandbox_restriction" | "failed" | "not_configured";

  const sendThankYouEmail = async (): Promise<ThankYouStatus> => {
    if (!canThankYouEmail || !resend || !siteSettings) return "not_configured";
    try {
      const thankYou = buildDonationThankYouEmail({
        name: data.name,
        purpose: data.purpose,
        amount: normalizedAmount,
        paymentMethod: data.paymentMethod || undefined,
        receiptNumber: data.receiptNumber || undefined,
        message: resolvedMessage,
        lang: data.lang,
        siteSettings,
      });

      const { error } = await resend.emails.send({
        from: fromEmail,
        to: [data.email],
        replyTo: toEmail || siteSettings.email,
        subject: thankYou.subject,
        html: thankYou.html,
        text: thankYou.text,
        attachments: thankYou.attachments,
      });

      if (error) {
        console.error("Donation thank-you Resend error:", error.message);
        return classifyResendError(error.message);
      }
      return "sent";
    } catch (error) {
      console.error("Donation thank-you email error:", error);
      return "failed";
    }
  };

  const [adminEmailSent, thankYouEmailStatus] = await Promise.all([
    sendAdminEmail(),
    sendThankYouEmail(),
  ]);
  const thankYouEmailSent = thankYouEmailStatus === "sent";

  if (!stored && !adminEmailSent && !thankYouEmailSent) {
    return NextResponse.json(
      {
        ok: false,
        code:
          thankYouEmailStatus === "sandbox_restriction"
            ? "domain_not_verified"
            : "delivery_failed",
        thankYouEmailSent: false,
        thankYouEmailStatus,
      },
      { status: 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    stored,
    adminEmailSent,
    thankYouEmailSent,
    thankYouEmailStatus,
  });
}
