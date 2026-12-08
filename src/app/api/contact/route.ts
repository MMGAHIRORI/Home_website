import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";

import { settings } from "@/lib/site";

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

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const attempts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    if (attempts.size > 500) {
      for (const [candidate, value] of attempts) {
        if (value.resetAt <= now) attempts.delete(candidate);
      }
    }
    return false;
  }

  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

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
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || settings.email;
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    "Maharshi Mangal Giri Ashram <onboarding@resend.dev>";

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
      const resend = new Resend(resendKey);
      const safe = {
        name: escapeHtml(data.name),
        email: escapeHtml(data.email),
        phone: escapeHtml(data.phone || "—"),
        subject: escapeHtml(data.subject),
        message: escapeHtml(data.message).replaceAll("\n", "<br />"),
        lang: data.lang === "hi" ? "Hindi" : "English",
      };

      const { error } = await resend.emails.send({
        from: fromEmail!,
        to: [toEmail!],
        replyTo: data.email,
        subject: `[Website enquiry] ${data.subject}`,
        html: `
          <div style="font-family:Georgia,'Times New Roman',serif;max-width:640px;margin:0 auto;padding:28px;background:#FFF8EA;color:#25201B;border:1px solid #E7D7B8;border-radius:16px;">
            <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#A97A28;">Maharshi Mangal Giri Ashram</p>
            <h1 style="margin:0 0 20px;font-size:22px;color:#702B2B;">New website enquiry</h1>
            <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.7;">
              <tr><td style="padding:8px 0;color:#6E6257;width:120px;">Name</td><td style="padding:8px 0;">${safe.name}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Email</td><td style="padding:8px 0;">${safe.email}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Phone</td><td style="padding:8px 0;">${safe.phone}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Subject</td><td style="padding:8px 0;">${safe.subject}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Language</td><td style="padding:8px 0;">${safe.lang}</td></tr>
            </table>
            <div style="margin-top:18px;padding-top:18px;border-top:1px solid #E7D7B8;font-size:14px;line-height:1.8;">
              ${safe.message}
            </div>
            <p style="margin:22px 0 0;font-size:11px;line-height:1.6;color:#6E6257;">Sent from the official Ashram website contact form. Reply directly to this email to respond to the visitor.</p>
          </div>
        `,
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
