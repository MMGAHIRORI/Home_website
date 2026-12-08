import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

import { getSiteSettings } from "@/lib/content-fetch";
import { buildContactAdminEmail } from "@/lib/email-templates";
import { createIpRateLimiter, getClientIp } from "@/lib/rate-limit";
import { createResendClient, getResendConfig } from "@/lib/resend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().default(""),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(10).max(5000),
  consent: z.literal(true),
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

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, code: "validation_failed" },
      { status: 400 },
    );
  }

  const data = parsed.data;

  // Honeypot: a hidden field real visitors never fill. Return a generic response
  // so automated submissions do not learn that they were rejected.
  if (data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    process.env.SUPABASE_URL?.trim();
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const { apiKey: resendKey, toEmail, fromEmail } = getResendConfig();

  const canStore = Boolean(supabaseUrl && supabaseServiceKey);
  const canEmail = Boolean(resendKey && toEmail && fromEmail);

  if (!canStore && !canEmail) {
    return NextResponse.json(
      { ok: false, code: "not_configured" },
      { status: 503 },
    );
  }

  if (canStore) {
    try {
      const supabase = createClient(supabaseUrl!, supabaseServiceKey!, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error } = await supabase.from("contact_messages").insert({
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        subject: data.subject,
        message: data.message,
        language: data.lang,
        source: "website",
      });
      if (error) {
        console.error("Contact form Supabase insert failed:", error.message);
        if (!canEmail) {
          return NextResponse.json(
            { ok: false, code: "storage_failed" },
            { status: 502 },
          );
        }
      }
    } catch (error) {
      console.error("Contact form Supabase error:", error);
      if (!canEmail) {
        return NextResponse.json(
          { ok: false, code: "storage_failed" },
          { status: 502 },
        );
      }
    }
  }

  if (canEmail) {
    try {
      const resend = createResendClient(resendKey);
      if (!resend) {
        throw new Error("Resend client unavailable");
      }
      const siteSettings = await getSiteSettings(data.lang);
      const emailPayload = buildContactAdminEmail({
        name: data.name,
        email: data.email,
        phone: data.phone,
        subject: data.subject,
        message: data.message,
        lang: data.lang,
        siteSettings,
      });

      const { error } = await resend.emails.send({
        from: fromEmail,
        to: [toEmail],
        replyTo: data.email,
        subject: emailPayload.subject,
        html: emailPayload.html,
        attachments: emailPayload.attachments,
      });

      if (error) {
        console.error("Contact form Resend error:", error.message);
        return NextResponse.json(
          { ok: false, code: "email_failed" },
          { status: 502 },
        );
      }
    } catch (error) {
      console.error("Contact form email error:", error);
      return NextResponse.json(
        { ok: false, code: "email_failed" },
        { status: 502 },
      );
    }
  }

  return NextResponse.json({ ok: true });
}
