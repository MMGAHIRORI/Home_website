import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

import { getSiteSettings } from "@/lib/content-fetch";
import {
  classifyResendError,
  createResendClient,
  getResendConfig,
} from "@/lib/resend";
import { ashram, siteUrl } from "@/lib/site";
import type { Lang, SiteSettings } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const donateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().default(""),
  purpose: z.string().trim().min(2).max(160),
  amount: z.union([z.number(), z.string()]).optional(),
  paymentMethod: z.string().trim().max(80).optional().default(""),
  receiptNumber: z.string().trim().max(64).optional().default(""),
  message: z.string().trim().max(5000).optional().default(""),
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

function buildThankYouEmail(input: {
  name: string;
  purpose: string;
  amount?: string;
  paymentMethod?: string;
  receiptNumber?: string;
  message: string;
  lang: Lang;
  siteSettings: SiteSettings;
}) {
  const { lang, siteSettings } = input;
  const ashramName = ashram.name[lang];
  const safe = {
    name: escapeHtml(input.name),
    purpose: escapeHtml(input.purpose),
    amount: input.amount ? escapeHtml(input.amount) : "",
    paymentMethod: input.paymentMethod ? escapeHtml(input.paymentMethod) : "",
    receiptNumber: input.receiptNumber ? escapeHtml(input.receiptNumber) : "",
    message: escapeHtml(input.message).replaceAll("\n", "<br />"),
    ashramName: escapeHtml(ashramName),
    phone: escapeHtml(siteSettings.phone),
    email: escapeHtml(siteSettings.email),
    address: escapeHtml(siteSettings.address[lang]),
  };

  if (lang === "hi") {
    const subject = `धन्यवाद — ${ashramName} (सेवा एवं दान रसीद${input.receiptNumber ? ` · ${input.receiptNumber}` : ""})`;
    const html = `
      <div style="font-family:'Noto Sans Devanagari',Georgia,serif;max-width:640px;margin:0 auto;padding:28px;background:#FFF8EA;color:#25201B;border:1px solid #E7D7B8;border-radius:16px;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#A97A28;">ॐ नमः शिवाय • ${safe.ashramName}</p>
        <h1 style="margin:0 0 16px;font-size:22px;color:#702B2B;">हार्दिक धन्यवाद, ${safe.name} जी</h1>
        <p style="margin:0 0 14px;font-size:14px;line-height:1.8;color:#25201B;">
          महर्षि मंगल गिरि आश्रम, अहिरोरी की ओर से आपका सादर अभिनंदन। आपकी सेवा एवं दान संबंधी विवरण हमें प्राप्त हो गया है।
        </p>
        <p style="margin:0 0 18px;font-size:14px;line-height:1.8;color:#6E6257;">
          आश्रम परिवार सेवा-सहयोग में आपकी श्रद्धा और सद्भाव के लिए आभारी है। भगवान शिव व गुरुदेव की कृपा सदैव आप पर बनी रहे।
        </p>
        <div style="margin:18px 0;padding:16px;background:#FFFCF5;border:1px solid #E7D7B8;border-radius:12px;font-size:13px;line-height:1.7;">
          <p style="margin:0 0 8px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#A97A28;">आपकी सेवा का विवरण</p>
          ${safe.receiptNumber ? `<p style="margin:0 0 6px;"><strong>रसीद संख्या:</strong> ${safe.receiptNumber}</p>` : ""}
          ${safe.amount ? `<p style="margin:0 0 6px;"><strong>राशि:</strong> ₹${safe.amount}</p>` : ""}
          ${safe.paymentMethod ? `<p style="margin:0 0 6px;"><strong>भुगतान माध्यम:</strong> ${safe.paymentMethod}</p>` : ""}
          <p style="margin:0 0 6px;"><strong>सेवा का उद्देश्य:</strong> ${safe.purpose}</p>
          <p style="margin:0;color:#6E6257;"><strong>विवरण:</strong><br />${safe.message}</p>
        </div>
        <p style="margin:16px 0 18px;padding:12px 14px;background:#FDF0DF;border-left:3px solid #D6A64F;border-radius:8px;font-size:12px;line-height:1.7;color:#6E6257;">
          आधिकारिक UPI ID: <strong>Q482320059@ybl</strong> • स्टेट बैंक ऑफ इंडिया (Hardoi) खाता: <strong>00000044399226357</strong> (IFSC: SBIN0000649)। किसी भी अतिरिक्त जानकारी के लिए आश्रम से संपर्क करें।
        </p>
        <div style="margin-top:20px;padding-top:16px;border-top:1px solid #E7D7B8;font-size:12px;line-height:1.7;color:#6E6257;">
          <strong style="color:#702B2B;">${safe.ashramName}</strong><br />
          ${safe.address}<br />
          फोन: ${safe.phone} • ईमेल: ${safe.email}<br />
          <a href="${siteUrl}/hi" style="color:#702B2B;">${siteUrl}/hi</a>
        </div>
      </div>
    `;
    const text = [
      `ॐ नमः शिवाय`,
      ``,
      `हार्दिक धन्यवाद, ${input.name} जी`,
      ``,
      `महर्षि मंगल गिरि आश्रम, अहिरोरी की ओर से आपका सादर अभिनंदन। आपकी सेवा एवं दान संबंधी विवरण हमें प्राप्त हो गया है।`,
      ``,
      `आपकी सेवा का विवरण:`,
      ...(input.receiptNumber ? [`रसीद संख्या: ${input.receiptNumber}`] : []),
      ...(input.amount ? [`राशि: ₹${input.amount}`] : []),
      ...(input.paymentMethod ? [`भुगतान माध्यम: ${input.paymentMethod}`] : []),
      `सेवा का उद्देश्य: ${input.purpose}`,
      `विवरण: ${input.message}`,
      ``,
      `आधिकारिक UPI ID: Q482320059@ybl | SBI खाता: 00000044399226357 (IFSC: SBIN0000649)`,
      ``,
      `${ashramName}`,
      `${siteSettings.address.hi}`,
      `फोन: ${siteSettings.phone} | ईमेल: ${siteSettings.email}`,
      `${siteUrl}/hi`,
    ].join("\n");

    return { subject, html, text };
  }

  const subject = `Thank you — ${ashramName} (Seva Receipt${input.receiptNumber ? ` · ${input.receiptNumber}` : ""})`;
  const html = `
    <div style="font-family:Georgia,'Times New Roman',serif;max-width:640px;margin:0 auto;padding:28px;background:#FFF8EA;color:#25201B;border:1px solid #E7D7B8;border-radius:16px;">
      <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#A97A28;">Om Namah Shivaya • ${safe.ashramName}</p>
      <h1 style="margin:0 0 16px;font-size:22px;color:#702B2B;">Heartfelt thanks, ${safe.name}</h1>
      <p style="margin:0 0 14px;font-size:14px;line-height:1.8;color:#25201B;">
        Warm greetings from Maharshi Mangal Giri Ashram, Ahirori. We have received your seva offering submission.
      </p>
      <p style="margin:0 0 18px;font-size:14px;line-height:1.8;color:#6E6257;">
        The Ashram family is deeply grateful for your devotion and generous support. May Lord Shiva and Gurudev bless you abundantly.
      </p>
      <div style="margin:18px 0;padding:16px;background:#FFFCF5;border:1px solid #E7D7B8;border-radius:12px;font-size:13px;line-height:1.7;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#A97A28;">Summary of your offering</p>
        ${safe.receiptNumber ? `<p style="margin:0 0 6px;"><strong>Receipt No.:</strong> ${safe.receiptNumber}</p>` : ""}
        ${safe.amount ? `<p style="margin:0 0 6px;"><strong>Amount:</strong> ₹${safe.amount}</p>` : ""}
        ${safe.paymentMethod ? `<p style="margin:0 0 6px;"><strong>Payment method:</strong> ${safe.paymentMethod}</p>` : ""}
        <p style="margin:0 0 6px;"><strong>Purpose of seva:</strong> ${safe.purpose}</p>
        <p style="margin:0;color:#6E6257;"><strong>Details:</strong><br />${safe.message}</p>
      </div>
      <p style="margin:16px 0 18px;padding:12px 14px;background:#FDF0DF;border-left:3px solid #D6A64F;border-radius:8px;font-size:12px;line-height:1.7;color:#6E6257;">
        Official Ashram UPI ID: <strong>Q482320059@ybl</strong> • State Bank of India (Hardoi) Account: <strong>00000044399226357</strong> (IFSC: SBIN0000649). Contact the Ashram office for any assistance.
      </p>
      <div style="margin-top:20px;padding-top:16px;border-top:1px solid #E7D7B8;font-size:12px;line-height:1.7;color:#6E6257;">
        <strong style="color:#702B2B;">${safe.ashramName}</strong><br />
        ${safe.address}<br />
        Phone: ${safe.phone} • Email: ${safe.email}<br />
        <a href="${siteUrl}/en" style="color:#702B2B;">${siteUrl}/en</a>
      </div>
    </div>
  `;
  const text = [
    `Om Namah Shivaya`,
    ``,
    `Heartfelt thanks, ${input.name}`,
    ``,
    `Warm greetings from Maharshi Mangal Giri Ashram, Ahirori. We have received your seva offering submission.`,
    ``,
    `Summary of your offering:`,
    ...(input.receiptNumber ? [`Receipt No.: ${input.receiptNumber}`] : []),
    ...(input.amount ? [`Amount: ₹${input.amount}`] : []),
    ...(input.paymentMethod ? [`Payment method: ${input.paymentMethod}`] : []),
    `Purpose of seva: ${input.purpose}`,
    `Details: ${input.message}`,
    ``,
    `Official Ashram UPI ID: Q482320059@ybl | SBI Account: 00000044399226357 (IFSC: SBIN0000649)`,
    ``,
    `${ashramName}`,
    `${siteSettings.address.en}`,
    `Phone: ${siteSettings.phone} | Email: ${siteSettings.email}`,
    `${siteUrl}/en`,
  ].join("\n");

  return { subject, html, text };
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

  const parsed = donateSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, code: "validation_failed" },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const normalizedAmount =
    data.amount !== undefined && String(data.amount).trim()
      ? String(data.amount).trim()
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
  let adminEmailSent = false;
  let thankYouEmailSent = false;
  let thankYouEmailStatus: "sent" | "sandbox_restriction" | "failed" | "not_configured" =
    canThankYouEmail ? "failed" : "not_configured";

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

  if (canAdminEmail && resend) {
    try {
      const safe = {
        name: escapeHtml(data.name),
        email: escapeHtml(data.email),
        phone: escapeHtml(data.phone || "—"),
        purpose: escapeHtml(data.purpose),
        amount: normalizedAmount ? escapeHtml(`₹${normalizedAmount}`) : "—",
        paymentMethod: escapeHtml(data.paymentMethod || "—"),
        receiptNumber: escapeHtml(data.receiptNumber || "—"),
        message: escapeHtml(resolvedMessage).replaceAll("\n", "<br />"),
        lang: data.lang === "hi" ? "Hindi" : "English",
      };

      const { error } = await resend.emails.send({
        from: fromEmail,
        to: [toEmail],
        replyTo: data.email,
        subject: `[Website donation] ${normalizedAmount ? `₹${normalizedAmount} · ` : ""}${data.purpose}`,
        html: `
          <div style="font-family:Georgia,'Times New Roman',serif;max-width:640px;margin:0 auto;padding:28px;background:#FFF8EA;color:#25201B;border:1px solid #E7D7B8;border-radius:16px;">
            <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#A97A28;">Maharshi Mangal Giri Ashram</p>
            <h1 style="margin:0 0 20px;font-size:22px;color:#702B2B;">New donation submission</h1>
            <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.7;">
              <tr><td style="padding:8px 0;color:#6E6257;width:130px;">Receipt No.</td><td style="padding:8px 0;">${safe.receiptNumber}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Name</td><td style="padding:8px 0;">${safe.name}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Email</td><td style="padding:8px 0;">${safe.email}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Phone</td><td style="padding:8px 0;">${safe.phone}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Amount</td><td style="padding:8px 0;">${safe.amount}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Method</td><td style="padding:8px 0;">${safe.paymentMethod}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Purpose</td><td style="padding:8px 0;">${safe.purpose}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Language</td><td style="padding:8px 0;">${safe.lang}</td></tr>
            </table>
            <div style="margin-top:18px;padding-top:18px;border-top:1px solid #E7D7B8;font-size:14px;line-height:1.8;">
              ${safe.message}
            </div>
            <p style="margin:22px 0 0;font-size:11px;line-height:1.6;color:#6E6257;">Sent from the official Ashram website donation form. Reply directly to this email to respond to the donor.</p>
          </div>
        `,
      });

      if (error) {
        console.error("Donation inquiry Resend error:", error.message);
      } else {
        adminEmailSent = true;
      }
    } catch (error) {
      console.error("Donation inquiry email error:", error);
    }
  }

  if (canThankYouEmail && resend) {
    try {
      const siteSettings = await getSiteSettings(data.lang);
      const thankYou = buildThankYouEmail({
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
      });

      if (error) {
        console.error("Donation thank-you Resend error:", error.message);
        thankYouEmailStatus = classifyResendError(error.message);
      } else {
        thankYouEmailSent = true;
        thankYouEmailStatus = "sent";
      }
    } catch (error) {
      console.error("Donation thank-you email error:", error);
      thankYouEmailStatus = "failed";
    }
  }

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
