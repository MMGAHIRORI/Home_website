import fs from "node:fs";
import path from "node:path";
import type { Attachment } from "resend";

import { ashram, siteUrl } from "@/lib/site";
import type { Lang, SiteSettings } from "@/lib/types";

const BRAND_LOGO_CID = "ashram-logo";
let cachedLogoBuffer: Buffer | null | undefined;

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function formatInrAmount(amount?: string | number): string {
  if (amount === undefined || amount === null) return "";
  const raw = String(amount).trim().replace(/^₹\s*/, "").replaceAll(",", "");
  if (!raw) return "";
  const numeric = Number(raw);
  if (Number.isFinite(numeric) && numeric > 0) {
    return `₹${numeric.toLocaleString("en-IN")}`;
  }
  return `₹${raw}`;
}

function getLogoBuffer(): Buffer | null {
  if (cachedLogoBuffer !== undefined) return cachedLogoBuffer;
  try {
    cachedLogoBuffer = fs.readFileSync(
      path.join(process.cwd(), "public", "brand", "logo-mark.png"),
    );
    return cachedLogoBuffer;
  } catch {
    try {
      cachedLogoBuffer = fs.readFileSync(
        path.join(process.cwd(), "public", "brand", "icon-192.png"),
      );
      return cachedLogoBuffer;
    } catch {
      cachedLogoBuffer = null;
      return null;
    }
  }
}

export function getBrandLogoAttachments(): Attachment[] {
  const buffer = getLogoBuffer();
  if (!buffer) return [];
  return [
    {
      filename: "ashram-logo.png",
      content: buffer,
      contentType: "image/png",
      contentId: BRAND_LOGO_CID,
    },
  ];
}

function formatDateIst(date: Date, lang: Lang): string {
  try {
    return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

interface BrandedShellInput {
  lang: Lang;
  preheader: string;
  eyebrow: string;
  bodyHtml: string;
  siteSettings: SiteSettings;
  hasLogo: boolean;
}

function renderBrandedShell({
  lang,
  preheader,
  eyebrow,
  bodyHtml,
  siteSettings,
  hasLogo,
}: BrandedShellInput): string {
  const primaryTitle =
    lang === "hi" ? ashram.name.hi : ashram.name.en;
  const secondaryTitle =
    lang === "hi" ? ashram.name.en : ashram.name.hi;
  const locationLine =
    lang === "hi"
      ? "अहिरोरी • हरदोई • उत्तर प्रदेश"
      : "Ahirori • Hardoi • Uttar Pradesh";
  const safeUrl = escapeHtml(`${siteUrl}/${lang}`);
  const safePhone = escapeHtml(siteSettings.phone);
  const safePhoneHref = escapeHtml(siteSettings.phoneHref);
  const safeEmail = escapeHtml(siteSettings.email);
  const safeAddress = escapeHtml(siteSettings.address[lang]);

  const logoMarkup = hasLogo
    ? `<img src="cid:${BRAND_LOGO_CID}" width="68" height="68" alt="${escapeHtml(primaryTitle)}" style="display:block;width:68px;height:68px;border-radius:999px;border:2px solid #D6A64F;background:#FFF8EA;" />`
    : `<div style="width:64px;height:64px;line-height:64px;text-align:center;border-radius:999px;border:2px solid #D6A64F;background:#FFF8EA;color:#702B2B;font-size:28px;font-weight:700;">ॐ</div>`;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background:#F9EEDB;color:#25201B;font-family:'Noto Sans Devanagari',Georgia,'Times New Roman',serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F9EEDB;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#FFF8EA;border:1px solid #E7D7B8;border-radius:18px;overflow:hidden;">
          <!-- Branded Header -->
          <tr>
            <td style="background:#4A1C1C;background-image:linear-gradient(135deg,#4A1C1C 0%,#702B2B 100%);padding:26px 28px 22px;border-bottom:3px solid #D6A64F;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td width="82" valign="middle" style="padding-right:16px;">
                    ${logoMarkup}
                  </td>
                  <td valign="middle">
                    <p style="margin:0 0 4px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#EBCB8A;">${escapeHtml(eyebrow)}</p>
                    <p style="margin:0;font-size:21px;line-height:1.25;font-weight:700;color:#FFF8EA;">${escapeHtml(primaryTitle)}</p>
                    <p style="margin:4px 0 0;font-size:13px;line-height:1.4;color:#F5E6C8;">${escapeHtml(secondaryTitle)}</p>
                    <p style="margin:4px 0 0;font-size:11px;letter-spacing:1.2px;color:#EBCB8A;">${escapeHtml(locationLine)}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding:28px 28px 22px;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Branded Footer -->
          <tr>
            <td style="background:#F9EEDB;padding:20px 28px;border-top:1px solid #E7D7B8;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="font-size:12px;line-height:1.75;color:#6E6257;">
                    <strong style="color:#702B2B;font-size:13px;">${escapeHtml(primaryTitle)}</strong><br />
                    ${safeAddress}<br />
                    ${lang === "hi" ? "फ़ोन" : "Phone"}: <a href="tel:${safePhoneHref}" style="color:#702B2B;text-decoration:none;font-weight:600;">${safePhone}</a>
                    &nbsp;•&nbsp;
                    ${lang === "hi" ? "ईमेल" : "Email"}: <a href="mailto:${safeEmail}" style="color:#702B2B;text-decoration:none;font-weight:600;">${safeEmail}</a>
                  </td>
                  <td align="right" valign="middle" style="padding-left:12px;">
                    <a href="${safeUrl}" style="display:inline-block;padding:9px 16px;background:#702B2B;color:#FFF8EA;text-decoration:none;font-size:12px;font-weight:600;border-radius:999px;border:1px solid #D6A64F;">
                      ${lang === "hi" ? "वेबसाइट देखें" : "Visit Website"}
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export interface DonationThankYouInput {
  name: string;
  purpose: string;
  amount?: string;
  paymentMethod?: string;
  receiptNumber?: string;
  message: string;
  lang: Lang;
  siteSettings: SiteSettings;
  createdAt?: Date;
}

interface KeyValueRow {
  label: string;
  value: string;
  accent?: boolean;
  multiline?: boolean;
}

function renderKeyValueRows(rows: KeyValueRow[], labelWidth = 150): string {
  return rows
    .map((row, idx) => {
      const border = idx === rows.length - 1 ? "" : "border-bottom:1px solid #F5E6C8;";
      const valueColor = row.accent ? "color:#702B2B;font-weight:700;" : "color:#25201B;";
      return `<tr>
        <td valign="${row.multiline ? "top" : "middle"}" style="padding:10px 18px;font-size:13px;color:#6E6257;width:${labelWidth}px;${border}">${escapeHtml(row.label)}</td>
        <td style="padding:10px 18px;font-size:13.5px;line-height:1.6;${valueColor}${border}">${row.value}</td>
      </tr>`;
    })
    .join("");
}

export function buildDonationThankYouEmail(input: DonationThankYouInput) {
  const { lang, siteSettings } = input;
  const createdAt = input.createdAt ?? new Date();
  const formattedDate = formatDateIst(createdAt, lang);
  const formattedAmount = formatInrAmount(input.amount);
  const ashramName = ashram.name[lang];
  const attachments = getBrandLogoAttachments();

  const copy =
    lang === "hi"
      ? {
          subject: `धन्यवाद — ${ashramName} (${formattedAmount ? `${formattedAmount} ` : ""}सेवा एवं दान रसीद${input.receiptNumber ? ` · ${input.receiptNumber}` : ""})`,
          preheader: `${formattedAmount ? `${formattedAmount} की ` : ""}सेवा अर्पण हेतु हार्दिक धन्यवाद एवं आधिकारिक रसीद — ${ashramName}`,
          eyebrow: "ॐ नमः शिवाय • सेवा एवं दान रसीद",
          mantra: "ॐ नमः शिवाय",
          greeting: `हार्दिक धन्यवाद, ${input.name} जी`,
          intro:
            "महर्षि मंगल गिरि आश्रम, अहिरोरी की ओर से आपका सादर अभिनंदन। आपकी सेवा एवं दान संबंधी विवरण हमें प्राप्त हो गया है।",
          blessing:
            "आश्रम परिवार भक्ति, अन्नदान और लोककल्याण की इस सेवा में आपके श्रद्धापूर्ण सहयोग के लिए हृदय से आभारी है। भगवान शिव एवं गुरुदेव की कृपा सदैव आप और आपके परिवार पर बनी रहे।",
          amountHeading: "अर्पित सेवा राशि",
          receiptBadgePrefix: "रसीद",
          tableTitle: "सेवा एवं दान रसीद विवरण",
          labels: {
            donor: "दानदाता का नाम",
            receipt: "रसीद संख्या",
            amount: "राशि",
            method: "भुगतान माध्यम",
            purpose: "सेवा का उद्देश्य",
            date: "दिनांक एवं समय",
            details: "विवरण",
          },
          paymentNoteTitle: "आधिकारिक आश्रम भुगतान विवरण:",
          paymentNoteBody:
            "UPI ID: <strong>Q482320059@ybl</strong> &nbsp;•&nbsp; स्टेट बैंक ऑफ इंडिया (Hardoi) खाता: <strong>00000044399226357</strong> (IFSC: SBIN0000649)",
          textHeader: `ॐ नमः शिवाय — ${ashramName}`,
          textIntro:
            "महर्षि मंगल गिरि आश्रम, अहिरोरी की ओर से आपका सादर अभिनंदन। आपकी सेवा एवं दान संबंधी विवरण हमें प्राप्त हो गया है।",
          textSummaryTitle: "सेवा एवं दान रसीद विवरण:",
          textPaymentLine:
            "आधिकारिक UPI ID: Q482320059@ybl | SBI खाता: 00000044399226357 (IFSC: SBIN0000649)",
          phoneLabel: "फ़ोन",
          emailLabel: "ईमेल",
        }
      : {
          subject: `Thank you — ${ashramName} (${formattedAmount ? `${formattedAmount} ` : ""}Seva Receipt${input.receiptNumber ? ` · ${input.receiptNumber}` : ""})`,
          preheader: `Heartfelt thanks for your ${formattedAmount ? `${formattedAmount} ` : ""}seva offering — official receipt from ${ashramName}.`,
          eyebrow: "Om Namah Shivaya • Seva Offering Receipt",
          mantra: "Om Namah Shivaya",
          greeting: `Heartfelt thanks, ${input.name}`,
          intro:
            "Warm greetings from Maharshi Mangal Giri Ashram, Ahirori. We have received your seva offering submission.",
          blessing:
            "The Ashram family is deeply grateful for your devotion and generous support towards worship, Annadan, and community welfare. May Lord Shiva and Gurudev bless you abundantly.",
          amountHeading: "Offering Amount",
          receiptBadgePrefix: "Receipt",
          tableTitle: "Seva Offering Receipt Summary",
          labels: {
            donor: "Donor Name",
            receipt: "Receipt No.",
            amount: "Amount",
            method: "Payment Method",
            purpose: "Purpose of Seva",
            date: "Date & Time",
            details: "Details",
          },
          paymentNoteTitle: "Official Ashram Payment Details:",
          paymentNoteBody:
            "UPI ID: <strong>Q482320059@ybl</strong> &nbsp;•&nbsp; State Bank of India (Hardoi) Account: <strong>00000044399226357</strong> (IFSC: SBIN0000649)",
          textHeader: `Om Namah Shivaya — ${ashramName}`,
          textIntro:
            "Warm greetings from Maharshi Mangal Giri Ashram, Ahirori. We have received your seva offering submission.",
          textSummaryTitle: "Summary of your offering:",
          textPaymentLine:
            "Official Ashram UPI ID: Q482320059@ybl | SBI Account: 00000044399226357 (IFSC: SBIN0000649)",
          phoneLabel: "Phone",
          emailLabel: "Email",
        };

  const safe = {
    name: escapeHtml(input.name),
    purpose: escapeHtml(input.purpose),
    amount: escapeHtml(formattedAmount),
    paymentMethod: input.paymentMethod ? escapeHtml(input.paymentMethod) : "",
    receiptNumber: input.receiptNumber ? escapeHtml(input.receiptNumber) : "",
    date: escapeHtml(formattedDate),
    message: escapeHtml(input.message).replaceAll("\n", "<br />"),
  };

  const rowsHtml = renderKeyValueRows([
    { label: copy.labels.donor, value: safe.name, accent: true },
    ...(safe.receiptNumber
      ? [{ label: copy.labels.receipt, value: safe.receiptNumber, accent: true }]
      : []),
    ...(safe.amount
      ? [{ label: copy.labels.amount, value: safe.amount, accent: true }]
      : []),
    ...(safe.paymentMethod
      ? [{ label: copy.labels.method, value: safe.paymentMethod }]
      : []),
    { label: copy.labels.purpose, value: safe.purpose },
    { label: copy.labels.date, value: safe.date },
    { label: copy.labels.details, value: safe.message, multiline: true },
  ]);

  const amountHeroHtml = safe.amount
    ? `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0;background:#FDF0DF;border:1px solid #D6A64F;border-radius:14px;">
        <tr>
          <td style="padding:18px 20px;">
            <p style="margin:0 0 4px;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#B94B12;font-weight:700;">${escapeHtml(copy.amountHeading)}</p>
            <p style="margin:0;font-size:30px;line-height:1.15;font-weight:700;color:#702B2B;">${safe.amount}</p>
          </td>
          <td align="right" valign="middle" style="padding:18px 20px;">
            ${
              safe.receiptNumber
                ? `<span style="display:inline-block;padding:6px 12px;background:#FFF8EA;border:1px solid #D6A64F;border-radius:999px;font-size:12px;font-weight:600;color:#702B2B;">${escapeHtml(copy.receiptBadgePrefix)}: ${safe.receiptNumber}</span>`
                : ""
            }
            <p style="margin:${safe.receiptNumber ? "6px" : "0"} 0 0;font-size:11px;color:#6E6257;">${safe.date}</p>
          </td>
        </tr>
      </table>
    `
    : "";

  const bodyHtml = `
    <p style="margin:0 0 8px;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;font-weight:700;color:#B94B12;">${escapeHtml(copy.mantra)}</p>
    <h1 style="margin:0 0 14px;font-size:23px;line-height:1.3;color:#702B2B;">${escapeHtml(copy.greeting)}</h1>
    <p style="margin:0 0 12px;font-size:14.5px;line-height:1.8;color:#25201B;">${escapeHtml(copy.intro)}</p>
    <p style="margin:0 0 6px;font-size:14px;line-height:1.8;color:#6E6257;">${escapeHtml(copy.blessing)}</p>
    ${amountHeroHtml}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0;background:#FFFCF5;border:1px solid #E7D7B8;border-radius:14px;">
      <tr>
        <td colspan="2" style="padding:14px 18px 10px;border-bottom:1px solid #E7D7B8;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#A97A28;font-weight:700;">
          ${escapeHtml(copy.tableTitle)}
        </td>
      </tr>
      ${rowsHtml}
    </table>
    <div style="margin:18px 0 4px;padding:13px 16px;background:#FDF0DF;border-left:3px solid #D6A64F;border-radius:8px;font-size:12px;line-height:1.75;color:#6E6257;">
      <strong style="color:#702B2B;">${escapeHtml(copy.paymentNoteTitle)}</strong><br />
      ${copy.paymentNoteBody}
    </div>
  `;

  const html = renderBrandedShell({
    lang,
    preheader: copy.preheader,
    eyebrow: copy.eyebrow,
    bodyHtml,
    siteSettings,
    hasLogo: attachments.length > 0,
  });

  const text = [
    copy.textHeader,
    ``,
    copy.greeting,
    ``,
    copy.textIntro,
    ``,
    copy.textSummaryTitle,
    ...(input.receiptNumber ? [`${copy.labels.receipt}: ${input.receiptNumber}`] : []),
    ...(formattedAmount ? [`${copy.labels.amount}: ${formattedAmount}`] : []),
    ...(input.paymentMethod ? [`${copy.labels.method}: ${input.paymentMethod}`] : []),
    `${copy.labels.purpose}: ${input.purpose}`,
    `${copy.labels.date}: ${formattedDate}`,
    `${copy.labels.details}: ${input.message}`,
    ``,
    copy.textPaymentLine,
    ``,
    `${ashramName}`,
    `${siteSettings.address[lang]}`,
    `${copy.phoneLabel}: ${siteSettings.phone} | ${copy.emailLabel}: ${siteSettings.email}`,
    `${siteUrl}/${lang}`,
  ].join("\n");

  return { subject: copy.subject, html, text, attachments };
}

export function buildDonationAdminEmail(input: DonationThankYouInput & { email: string; phone: string }) {
  const attachments = getBrandLogoAttachments();
  const formattedAmount = formatInrAmount(input.amount) || "—";
  const safe = {
    name: escapeHtml(input.name),
    email: escapeHtml(input.email),
    phone: escapeHtml(input.phone || "—"),
    purpose: escapeHtml(input.purpose),
    amount: escapeHtml(formattedAmount),
    paymentMethod: escapeHtml(input.paymentMethod || "—"),
    receiptNumber: escapeHtml(input.receiptNumber || "—"),
    message: escapeHtml(input.message).replaceAll("\n", "<br />"),
    langLabel: input.lang === "hi" ? "Hindi" : "English",
  };

  const rowsHtml = renderKeyValueRows(
    [
      { label: "Payment status", value: "Pending bank verification", accent: true },
      { label: "Name", value: safe.name, accent: true },
      { label: "Email", value: safe.email },
      { label: "Phone", value: safe.phone },
      { label: "Amount", value: safe.amount, accent: true },
      { label: "Method", value: safe.paymentMethod },
      { label: "Purpose", value: safe.purpose },
      { label: "Language", value: safe.langLabel },
      { label: "Details", value: safe.message, multiline: true },
    ],
    135,
  );

  const subject = `[Pending verification] ${formattedAmount !== "—" ? `${formattedAmount} · ` : ""}${input.purpose}`;
  const bodyHtml = `
    <h1 style="margin:0 0 16px;font-size:21px;color:#702B2B;">Check the UTR and amount against the bank statement before approval</h1>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#FFFCF5;border:1px solid #E7D7B8;border-radius:14px;font-size:13.5px;">
      ${rowsHtml}
    </table>
    <p style="margin:16px 0 0;font-size:12px;color:#6E6257;">Sent from the official Ashram website donation form. Reply directly to respond to the donor.</p>
  `;

  const html = renderBrandedShell({
    lang: "en",
    preheader: `New website donation: ${formattedAmount} for ${input.purpose}`,
    eyebrow: "Ashram Seva Notification",
    bodyHtml,
    siteSettings: input.siteSettings,
    hasLogo: attachments.length > 0,
  });

  return { subject, html, attachments };
}

export function buildContactAdminEmail(input: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  lang: Lang;
  siteSettings: SiteSettings;
}) {
  const attachments = getBrandLogoAttachments();
  const safe = {
    name: escapeHtml(input.name),
    email: escapeHtml(input.email),
    phone: escapeHtml(input.phone || "—"),
    subject: escapeHtml(input.subject),
    message: escapeHtml(input.message).replaceAll("\n", "<br />"),
    langLabel: input.lang === "hi" ? "Hindi" : "English",
  };

  const rowsHtml = renderKeyValueRows(
    [
      { label: "Name", value: safe.name, accent: true },
      { label: "Email", value: safe.email },
      { label: "Phone", value: safe.phone },
      { label: "Subject", value: safe.subject },
      { label: "Language", value: safe.langLabel },
      { label: "Message", value: safe.message, multiline: true },
    ],
    120,
  );

  const subject = `[Website enquiry] ${input.subject}`;
  const bodyHtml = `
    <h1 style="margin:0 0 16px;font-size:21px;color:#702B2B;">New website enquiry</h1>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#FFFCF5;border:1px solid #E7D7B8;border-radius:14px;font-size:13.5px;">
      ${rowsHtml}
    </table>
    <p style="margin:16px 0 0;font-size:12px;color:#6E6257;">Sent from the official Ashram website contact form. Reply directly to respond to the visitor.</p>
  `;

  const html = renderBrandedShell({
    lang: "en",
    preheader: `New contact enquiry from ${input.name}: ${input.subject}`,
    eyebrow: "Ashram Contact Enquiry",
    bodyHtml,
    siteSettings: input.siteSettings,
    hasLogo: attachments.length > 0,
  });

  return { subject, html, attachments };
}
