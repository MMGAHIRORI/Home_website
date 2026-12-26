import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { getSiteSettings } from "@/lib/content-fetch";
import { buildDonationAdminEmail } from "@/lib/email-templates";
import { createIpRateLimiter, getClientIp } from "@/lib/rate-limit";
import { createResendClient, getResendConfig } from "@/lib/resend";

const lookup = z.object({
  email: z.string().trim().email().max(200).toLowerCase(),
  utr: z.string().trim().regex(/^[a-zA-Z0-9]{8,35}$/).toUpperCase(),
});
const submission = lookup.extend({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(40),
  purpose: z.string().trim().min(1).max(160),
  amount: z.number().int().min(1).max(100_000_000),
  paymentMethod: z.enum(["upi", "bank"]),
  lang: z.enum(["hi", "en"]),
  website: z.string().max(0).optional(),
});
const limit = createIpRateLimiter(15 * 60_000, 5);
const lookupLimit = createIpRateLimiter(15 * 60_000, 20);
const fail = (status: number) => NextResponse.json({ ok: false }, { status });

async function notifyAdmin(data: z.infer<typeof submission>) {
  const { apiKey, toEmail, fromEmail } = getResendConfig();
  const resend = createResendClient(apiKey);
  if (!resend || !toEmail || !fromEmail) return;
  const mail = buildDonationAdminEmail({
    ...data, amount: String(data.amount), message: "UTR: " + data.utr,
    siteSettings: await getSiteSettings(data.lang),
  });
  const { error } = await resend.emails.send({
    from: fromEmail, to: [toEmail], replyTo: data.email, subject: mail.subject,
    html: mail.html, attachments: mail.attachments,
  });
  if (error) console.error("Donation notification failed");
}

export async function POST(request: NextRequest) {
  const checking = request.nextUrl.searchParams.get("status") === "1";
  if ((checking ? lookupLimit : limit)(getClientIp(request))) return fail(429);
  const body = await request.json().catch(() => null);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return fail(503);
  try {
    const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    if (checking) {
      const match = lookup.safeParse(body);
      if (!match.success) return fail(400);
      const { data, error } = await db.from("donation_inquiries")
        .select("status, receipt_number, verified_at, amount, name, email, phone, payment_method, purpose")
        .eq("email", match.data.email).eq("utr", match.data.utr).maybeSingle();
      if (error) return fail(503);
      if (!data) return fail(404);
      if (data.status === "verified" && data.receipt_number && data.verified_at) {
        return NextResponse.json({ ok: true, status: "verified", receipt: {
          receiptNumber: data.receipt_number, createdAt: data.verified_at, amount: data.amount,
          name: data.name, email: data.email, phone: data.phone, paymentMethod: data.payment_method,
          purposeLabel: data.purpose,
        } }, { headers: { "Cache-Control": "private, no-store" } });
      }
      return NextResponse.json({ ok: true, status: ["rejected", "archived"].includes(data.status) ? "review" : "pending" });
    }

    const parsed = submission.safeParse(body);
    if (!parsed.success) return fail(400);
    const data = parsed.data;
    const { error } = await db.from("donation_inquiries").insert({
      name: data.name, email: data.email, phone: data.phone || null, purpose: data.purpose,
      amount: data.amount, payment_method: data.paymentMethod, utr: data.utr,
      message: "UTR: " + data.utr, language: data.lang, source: "website",
    });
    if (error) return fail(error.code === "23505" ? 409 : 503);
    await notifyAdmin(data).catch(() => console.error("Donation notification unavailable"));
    return NextResponse.json({ ok: true, stored: true, status: "pending" }, { status: 201 });
  } catch {
    return fail(503);
  }
}
