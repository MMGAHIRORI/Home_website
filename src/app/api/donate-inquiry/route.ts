import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";

import { getSiteSettings } from "@/lib/content-fetch";
import { ashram, settings, siteUrl } from "@/lib/site";
import type { Lang, SiteSettings } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const donateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().default(""),
  purpose: z.string().trim().min(2).max(160),
  message: z.string().trim().min(10).max(5000),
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
  message: string;
  lang: Lang;
  siteSettings: SiteSettings;
}) {
  const { lang, siteSettings } = input;
  const ashramName = ashram.name[lang];
  const safe = {
    name: escapeHtml(input.name),
    purpose: escapeHtml(input.purpose),
    message: escapeHtml(input.message).replaceAll("\n", "<br />"),
    ashramName: escapeHtml(ashramName),
    phone: escapeHtml(siteSettings.phone),
    email: escapeHtml(siteSettings.email),
    address: escapeHtml(siteSettings.address[lang]),
  };

  if (lang === "hi") {
    const subject = `धन्यवाद — ${ashramName} (सेवा एवं दान पूछताछ)`;
    const html = `
      <div style="font-family:'Noto Sans Devanagari',Georgia,serif;max-width:640px;margin:0 auto;padding:28px;background:#FFF8EA;color:#25201B;border:1px solid #E7D7B8;border-radius:16px;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#A97A28;">ॐ नमः शिवाय • ${safe.ashramName}</p>
        <h1 style="margin:0 0 16px;font-size:22px;color:#702B2B;">हार्दिक धन्यवाद, ${safe.name} जी</h1>
        <p style="margin:0 0 14px;font-size:14px;line-height:1.8;color:#25201B;">
          महर्षि मंगल गिरि आश्रम, अहिरोरी की ओर से आपका सादर अभिनंदन। आपकी सेवा एवं दान संबंधी पूछताछ हमें प्राप्त हो गई है।
        </p>
        <p style="margin:0 0 18px;font-size:14px;line-height:1.8;color:#6E6257;">
          आश्रम परिवार सेवा-सहयोग में आपकी श्रद्धा और सद्भाव के लिए आभारी है। आश्रम के प्रतिनिधि शीघ्र ही आपसे संपर्क कर आगे की व्यवस्था एवं पुष्टि की जानकारी साझा करेंगे।
        </p>
        <div style="margin:18px 0;padding:16px;background:#FFFCF5;border:1px solid #E7D7B8;border-radius:12px;font-size:13px;line-height:1.7;">
          <p style="margin:0 0 8px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#A97A28;">आपकी पूछताछ का विवरण</p>
          <p style="margin:0 0 6px;"><strong>सेवा का उद्देश्य:</strong> ${safe.purpose}</p>
          <p style="margin:0;color:#6E6257;"><strong>संदेश:</strong><br />${safe.message}</p>
        </div>
        <p style="margin:16px 0 18px;padding:12px 14px;background:#FDF0DF;border-left:3px solid #D6A64F;border-radius:8px;font-size:12px;line-height:1.7;color:#6E6257;">
          कृपया ध्यान दें: यह वेबसाइट कोई ऑनलाइन भुगतान लिंक, बैंक खाता या यूपीआई विवरण जारी नहीं करती। किसी भी दान से पहले आश्रम के आधिकारिक संपर्क माध्यमों से ही पुष्टि करें।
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
      `महर्षि मंगल गिरि आश्रम, अहिरोरी की ओर से आपका सादर अभिनंदन। आपकी सेवा एवं दान संबंधी पूछताछ हमें प्राप्त हो गई है।`,
      `आश्रम परिवार सेवा-सहयोग में आपकी श्रद्धा और सद्भाव के लिए आभारी है। आश्रम के प्रतिनिधि शीघ्र ही आपसे संपर्क कर आगे की व्यवस्था एवं पुष्टि की जानकारी साझा करेंगे।`,
      ``,
      `आपकी पूछताछ का विवरण:`,
      `सेवा का उद्देश्य: ${input.purpose}`,
      `संदेश: ${input.message}`,
      ``,
      `कृपया ध्यान दें: किसी भी दान से पहले आश्रम के आधिकारिक संपर्क माध्यमों से ही पुष्टि करें।`,
      ``,
      `${ashramName}`,
      `${siteSettings.address.hi}`,
      `फोन: ${siteSettings.phone} | ईमेल: ${siteSettings.email}`,
      `${siteUrl}/hi`,
    ].join("\n");

    return { subject, html, text };
  }

  const subject = `Thank you — ${ashramName} (Seva & Donation Enquiry)`;
  const html = `
    <div style="font-family:Georgia,'Times New Roman',serif;max-width:640px;margin:0 auto;padding:28px;background:#FFF8EA;color:#25201B;border:1px solid #E7D7B8;border-radius:16px;">
      <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#A97A28;">Om Namah Shivaya • ${safe.ashramName}</p>
      <h1 style="margin:0 0 16px;font-size:22px;color:#702B2B;">Heartfelt thanks, ${safe.name}</h1>
      <p style="margin:0 0 14px;font-size:14px;line-height:1.8;color:#25201B;">
        Warm greetings from Maharshi Mangal Giri Ashram, Ahirori. We have received your seva and donation enquiry.
      </p>
      <p style="margin:0 0 18px;font-size:14px;line-height:1.8;color:#6E6257;">
        The Ashram family is deeply grateful for your devotion and willingness to support seva. A representative from the Ashram will contact you soon to confirm arrangements and guide you further.
      </p>
      <div style="margin:18px 0;padding:16px;background:#FFFCF5;border:1px solid #E7D7B8;border-radius:12px;font-size:13px;line-height:1.7;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#A97A28;">Summary of your enquiry</p>
        <p style="margin:0 0 6px;"><strong>Purpose of seva:</strong> ${safe.purpose}</p>
        <p style="margin:0;color:#6E6257;"><strong>Message:</strong><br />${safe.message}</p>
      </div>
      <p style="margin:16px 0 18px;padding:12px 14px;background:#FDF0DF;border-left:3px solid #D6A64F;border-radius:8px;font-size:12px;line-height:1.7;color:#6E6257;">
        Please note: This website does not publish bank details, UPI IDs or online payment links. Always confirm directly with the Ashram through our official contact channels before making any contribution.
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
    `Warm greetings from Maharshi Mangal Giri Ashram, Ahirori. We have received your seva and donation enquiry.`,
    `The Ashram family is deeply grateful for your devotion and willingness to support seva. A representative from the Ashram will contact you soon to confirm arrangements and guide you further.`,
    ``,
    `Summary of your enquiry:`,
    `Purpose of seva: ${input.purpose}`,
    `Message: ${input.message}`,
    ``,
    `Please note: Always confirm directly with the Ashram through our official contact channels before making any contribution.`,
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
        message: data.message,
        language: data.lang,
        source: "website",
      });
      if (error) {
        console.error("Donation inquiry Supabase insert failed:", error.message);
        if (!canAdminEmail && !canThankYouEmail) {
          return NextResponse.json(
            { ok: false, code: "storage_failed" },
            { status: 502 },
          );
        }
      } else {
        stored = true;
      }
    } catch (error) {
      console.error("Donation inquiry Supabase error:", error);
      if (!canAdminEmail && !canThankYouEmail) {
        return NextResponse.json(
          { ok: false, code: "storage_failed" },
          { status: 502 },
        );
      }
    }
  }

  const resend = resendKey ? new Resend(resendKey) : null;

  if (canAdminEmail && resend) {
    try {
      const safe = {
        name: escapeHtml(data.name),
        email: escapeHtml(data.email),
        phone: escapeHtml(data.phone || "—"),
        purpose: escapeHtml(data.purpose),
        message: escapeHtml(data.message).replaceAll("\n", "<br />"),
        lang: data.lang === "hi" ? "Hindi" : "English",
      };

      const { error } = await resend.emails.send({
        from: fromEmail!,
        to: [toEmail!],
        replyTo: data.email,
        subject: `[Website donation enquiry] ${data.purpose}`,
        html: `
          <div style="font-family:Georgia,'Times New Roman',serif;max-width:640px;margin:0 auto;padding:28px;background:#FFF8EA;color:#25201B;border:1px solid #E7D7B8;border-radius:16px;">
            <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#A97A28;">Maharshi Mangal Giri Ashram</p>
            <h1 style="margin:0 0 20px;font-size:22px;color:#702B2B;">New donation enquiry</h1>
            <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.7;">
              <tr><td style="padding:8px 0;color:#6E6257;width:120px;">Name</td><td style="padding:8px 0;">${safe.name}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Email</td><td style="padding:8px 0;">${safe.email}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Phone</td><td style="padding:8px 0;">${safe.phone}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Purpose</td><td style="padding:8px 0;">${safe.purpose}</td></tr>
              <tr><td style="padding:8px 0;color:#6E6257;">Language</td><td style="padding:8px 0;">${safe.lang}</td></tr>
            </table>
            <div style="margin-top:18px;padding-top:18px;border-top:1px solid #E7D7B8;font-size:14px;line-height:1.8;">
              ${safe.message}
            </div>
            <p style="margin:22px 0 0;font-size:11px;line-height:1.6;color:#6E6257;">Sent from the official Ashram website donation enquiry form. Reply directly to this email to respond to the visitor.</p>
          </div>
        `,
      });

      if (error) {
        console.error("Donation inquiry Resend error:", error.message);
        if (!stored) {
          return NextResponse.json(
            { ok: false, code: "email_failed" },
            { status: 502 },
          );
        }
      } else {
        adminEmailSent = true;
      }
    } catch (error) {
      console.error("Donation inquiry email error:", error);
      if (!stored) {
        return NextResponse.json(
          { ok: false, code: "email_failed" },
          { status: 502 },
        );
      }
    }
  }

  if (canThankYouEmail && resend) {
    try {
      const siteSettings = await getSiteSettings(data.lang);
      const thankYou = buildThankYouEmail({
        name: data.name,
        purpose: data.purpose,
        message: data.message,
        lang: data.lang,
        siteSettings,
      });

      const { error } = await resend.emails.send({
        from: fromEmail!,
        to: [data.email],
        replyTo: toEmail || siteSettings.email,
        subject: thankYou.subject,
        html: thankYou.html,
        text: thankYou.text,
      });

      if (error) {
        console.error("Donation thank-you Resend error:", error.message);
        if (!stored && !adminEmailSent) {
          return NextResponse.json(
            { ok: false, code: "email_failed" },
            { status: 502 },
          );
        }
      } else {
        thankYouEmailSent = true;
      }
    } catch (error) {
      console.error("Donation thank-you email error:", error);
      if (!stored && !adminEmailSent) {
        return NextResponse.json(
          { ok: false, code: "email_failed" },
          { status: 502 },
        );
      }
    }
  }

  return NextResponse.json({ ok: true, thankYouEmailSent });
}
