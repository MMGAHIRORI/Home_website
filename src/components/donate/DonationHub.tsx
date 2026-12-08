"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Heart,
  Landmark,
  Loader2,
  Printer,
  RotateCcw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

import type { Lang } from "@/lib/types";

export const ASHRAM_UPI_ID = "Q482320059@ybl";
export const ASHRAM_PAYEE_NAME = "Maharshi Mangal Giri Ashram";

export const ASHRAM_BANK_DETAILS = {
  bank: "State Bank of India",
  account: "00000044399226357",
  ifsc: "SBIN0000649",
  branch: "Hardoi",
} as const;

const PRESET_AMOUNTS = [501, 1100, 2100, 5100, 11000] as const;

interface PurposeOption {
  value: string;
  label: {
    hi: string;
    en: string;
  };
}

const DEFAULT_PURPOSES: PurposeOption[] = [
  { value: "General Seva", label: { hi: "सामान्य सेवा", en: "General Seva" } },
  { value: "Annadan / Bhandara", label: { hi: "अन्नदान / भंडारा सेवा", en: "Annadan / Bhandara" } },
  { value: "Temple Upkeep", label: { hi: "मंदिर एवं आश्रम रखरखाव", en: "Temple Upkeep" } },
  { value: "Festival Celebration", label: { hi: "उत्सव एवं धार्मिक आयोजन", en: "Festival Celebration" } },
  { value: "Education", label: { hi: "वैदिक शिक्षा एवं अध्ययन", en: "Education" } },
];

type CopyKey = "upi" | "bank" | "account" | "ifsc" | "branch";

interface ReceiptData {
  receiptNumber: string;
  createdAt: string;
  amount: number;
  name: string;
  email: string;
  phone: string;
  paymentMethod: "upi" | "bank";
  purposeLabel: string;
  purposeValue: string;
  thankYouEmailSent: boolean;
  emailNote?: string;
}

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function DonationHub({
  lang,
  extraPurposes = [],
}: {
  lang: Lang;
  extraPurposes?: string[];
}) {
  const [amountInput, setAmountInput] = useState<string>("1100");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "bank">("upi");
  const [purposeValue, setPurposeValue] = useState<string>(DEFAULT_PURPOSES[0].value);
  const [copiedKey, setCopiedKey] = useState<CopyKey | null>(null);
  const [qrFallback, setQrFallback] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const purposeOptions = useMemo(() => {
    const merged = [...DEFAULT_PURPOSES];
    const known = new Set(
      merged.flatMap((item) => [
        item.value.toLowerCase(),
        item.label.hi.toLowerCase(),
        item.label.en.toLowerCase(),
      ]),
    );
    for (const extra of extraPurposes) {
      const cleaned = extra.trim();
      const lower = cleaned.toLowerCase();
      if (
        !cleaned ||
        known.has(lower) ||
        (lower.includes("भंडारा") && lower.includes("अन्नदान"))
      ) {
        continue;
      }
      known.add(lower);
      merged.push({
        value: cleaned,
        label: { hi: cleaned, en: cleaned },
      });
    }
    return merged;
  }, [extraPurposes]);

  const parsedAmount = Number(amountInput);
  const activeAmount =
    Number.isFinite(parsedAmount) && parsedAmount >= 1 ? Math.round(parsedAmount) : 1100;

  const isDefaultQrState =
    activeAmount === 1100 && purposeValue === "General Seva";

  const upiDeepLink = `upi://pay?pa=${ASHRAM_UPI_ID}&pn=${encodeURIComponent(
    ASHRAM_PAYEE_NAME,
  )}&am=${activeAmount}&cu=INR&tn=${encodeURIComponent(purposeValue)}`;

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
    upiDeepLink,
  )}`;

  const selectedPurposeOption =
    purposeOptions.find((option) => option.value === purposeValue) ?? DEFAULT_PURPOSES[0];

  const handleCopy = async (key: CopyKey, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  const handlePresetClick = (preset: number) => {
    setAmountInput(String(preset));
    setQrFallback(false);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (!Number.isFinite(parsedAmount) || parsedAmount < 1) {
      setStatus("error");
      setErrorMessage(
        lang === "hi"
          ? "कृपया ₹1 या उससे अधिक राशि दर्ज करें।"
          : "Please enter a donation amount of at least ₹1.",
      );
      return;
    }

    if (name.trim().length < 2) {
      setStatus("error");
      setErrorMessage(
        lang === "hi"
          ? "कृपया अपना पूरा नाम दर्ज करें।"
          : "Please enter your full name.",
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus("error");
      setErrorMessage(
        lang === "hi"
          ? "कृपया मान्य ईमेल पता दर्ज करें।"
          : "Please enter a valid email address.",
      );
      return;
    }

    setStatus("sending");

    const now = new Date();
    const receiptNumber = `MMG-${now.getFullYear()}-${String(now.getTime()).slice(-6)}`;
    const methodLabel =
      paymentMethod === "upi"
        ? `UPI (${ASHRAM_UPI_ID})`
        : `Bank Transfer (${ASHRAM_BANK_DETAILS.bank})`;

    let thankYouEmailSent = false;
    let emailNote = "";

    try {
      const response = await fetch("/api/donate-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          purpose: selectedPurposeOption.label[lang],
          amount: activeAmount,
          paymentMethod: methodLabel,
          receiptNumber,
          message:
            lang === "hi"
              ? `वेबसाइट से अर्पित सेवा: ${selectedPurposeOption.label.hi} हेतु ${methodLabel} के माध्यम से ${formatInr(activeAmount)}।`
              : `Offering recorded via website: ${formatInr(activeAmount)} via ${methodLabel} for ${selectedPurposeOption.value}.`,
          lang,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as {
        thankYouEmailSent?: boolean;
        thankYouEmailStatus?: string;
        code?: string;
      };

      thankYouEmailSent = Boolean(response.ok && result.thankYouEmailSent);

      if (!thankYouEmailSent) {
        if (
          result.thankYouEmailStatus === "sandbox_restriction" ||
          result.code === "domain_not_verified"
        ) {
          emailNote =
            lang === "hi"
              ? "रसीद स्क्रीन पर तैयार है। ईमेल भेजने के लिए Resend में आपका डोमेन वेरिफाई व CONTACT_FROM_EMAIL सेट होना आवश्यक है।"
              : "Receipt generated on screen. Note: Sending thank-you emails to donors requires a verified Resend domain in CONTACT_FROM_EMAIL.";
        } else if (
          result.thankYouEmailStatus === "not_configured" ||
          result.code === "not_configured"
        ) {
          emailNote =
            lang === "hi"
              ? "रसीद तैयार है। ऑटोमैटिक धन्यवाद ईमेल के लिए सर्वर पर RESEND_API_KEY कॉन्फ़िगर होना आवश्यक है।"
              : "Receipt generated on screen. Configure RESEND_API_KEY on the server to enable automatic thank-you emails.";
        }
      }
    } catch {
      // Instant receipt is still generated locally even if notification API is unreachable.
    }

    setStatus("idle");
    setReceipt({
      receiptNumber,
      createdAt: now.toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      amount: activeAmount,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      paymentMethod,
      purposeLabel: selectedPurposeOption.label[lang],
      purposeValue: selectedPurposeOption.value,
      thankYouEmailSent,
      emailNote,
    });
  };

  const handleResetReceipt = () => {
    setReceipt(null);
    setName("");
    setEmail("");
    setPhone("");
  };

  const bankRows: Array<{
    key: CopyKey;
    label: string;
    value: string;
    copyTitle: string;
  }> = [
    {
      key: "bank",
      label: lang === "hi" ? "बैंक" : "Bank",
      value: ASHRAM_BANK_DETAILS.bank,
      copyTitle: lang === "hi" ? "बैंक का नाम कॉपी करें" : "Copy Bank",
    },
    {
      key: "account",
      label: lang === "hi" ? "खाता संख्या" : "Account",
      value: ASHRAM_BANK_DETAILS.account,
      copyTitle: lang === "hi" ? "खाता संख्या कॉपी करें" : "Copy Account",
    },
    {
      key: "ifsc",
      label: "IFSC",
      value: ASHRAM_BANK_DETAILS.ifsc,
      copyTitle: lang === "hi" ? "IFSC कोड कॉपी करें" : "Copy IFSC",
    },
    {
      key: "branch",
      label: lang === "hi" ? "शाखा" : "Branch",
      value: ASHRAM_BANK_DETAILS.branch,
      copyTitle: lang === "hi" ? "शाखा कॉपी करें" : "Copy Branch",
    },
  ];

  return (
    <div className="grid items-start gap-8 lg:grid-cols-3 print:block">
      {/* Left column: UPI QR + Bank Transfer */}
      <div className="space-y-6 lg:col-span-1 print:hidden">
        {/* Card 1: UPI */}
        <div className="rounded-3xl border border-line/90 bg-cream-light p-6 shadow-soft">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-saffron to-gold text-white shadow-sm">
              <Smartphone className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <h2 className="font-heading text-2xl font-semibold text-maroon">
              UPI
            </h2>
          </div>

          <p className="mt-4 text-[13px] text-muted">
            {lang === "hi"
              ? "QR कोड स्कैन करें या UPI ID पर भुगतान करें:"
              : "Scan QR or pay to UPI ID:"}
          </p>

          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-line/80 bg-cream-deep/75 px-4 py-3">
            <code className="select-all font-mono text-[14px] font-medium text-maroon">
              {ASHRAM_UPI_ID}
            </code>
            <button
              type="button"
              onClick={() => handleCopy("upi", ASHRAM_UPI_ID)}
              aria-label={lang === "hi" ? "UPI ID कॉपी करें" : "Copy UPI ID"}
              title={lang === "hi" ? "UPI ID कॉपी करें" : "Copy UPI ID"}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line/80 bg-cream-light text-maroon transition-colors hover:border-gold hover:bg-cream"
            >
              {copiedKey === "upi" ? (
                <Check className="h-4 w-4 text-[#2f6b48]" strokeWidth={2} />
              ) : (
                <Copy className="h-4 w-4" strokeWidth={1.8} />
              )}
            </button>
          </div>

          <div className="mt-4 rounded-2xl border border-line bg-white p-5 text-center shadow-inner">
            <img
              src={qrFallback ? "/images/upi-qr-default.png" : qrUrl}
              onError={() => {
                if (!qrFallback) setQrFallback(true);
              }}
              alt={
                lang === "hi"
                  ? `${ASHRAM_UPI_ID} के लिए UPI QR कोड`
                  : `UPI QR for ${ASHRAM_UPI_ID}`
              }
              width={200}
              height={200}
              className="mx-auto h-44 w-44 object-contain"
            />
            <p className="mt-3 text-[12px] leading-5 text-muted">
              {qrFallback && !isDefaultQrState
                ? lang === "hi"
                  ? `आधिकारिक आश्रम QR कोड प्रदर्शित है — कृपया अपने UPI ऐप में ${formatInr(activeAmount)} दर्ज करें।`
                  : `Official Ashram QR shown — please enter ${formatInr(activeAmount)} in your UPI app.`
                : lang === "hi"
                  ? `किसी भी UPI ऐप से ${formatInr(activeAmount)} का भुगतान करने के लिए स्कैन करें`
                  : `Scan to pay ${formatInr(activeAmount)} via any UPI app`}
            </p>
            <a
              href={upiDeepLink}
              className="mt-3 inline-flex items-center justify-center rounded-full border border-gold/50 bg-cream px-4 py-1.5 text-[11px] font-medium text-maroon transition-colors hover:border-maroon hover:bg-cream-deep sm:hidden"
            >
              {lang === "hi" ? "UPI ऐप में खोलें" : "Open in UPI App"}
            </a>
          </div>
        </div>

        {/* Card 2: Bank Transfer */}
        <div className="rounded-3xl border border-line/90 bg-cream-light p-6 shadow-soft">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-saffron to-gold text-white shadow-sm">
              <Landmark className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <h2 className="font-heading text-2xl font-semibold text-maroon">
              {lang === "hi" ? "बैंक ट्रांसफर" : "Bank Transfer"}
            </h2>
          </div>

          <dl className="mt-4 divide-y divide-line/70">
            {bankRows.map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between gap-3 py-3 text-[13.5px]"
              >
                <dt className="text-muted">{row.label}</dt>
                <dd className="flex items-center gap-2 text-right font-semibold text-ink">
                  <span className="break-all select-all">{row.value}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(row.key, row.value)}
                    aria-label={row.copyTitle}
                    title={row.copyTitle}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-cream-deep hover:text-maroon"
                  >
                    {copiedKey === row.key ? (
                      <Check className="h-3.5 w-3.5 text-[#2f6b48]" strokeWidth={2} />
                    ) : (
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.7} />
                    )}
                  </button>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Right column: Make an Offering + Instant Printable Receipt */}
      <div className="lg:col-span-2 print:w-full">
        <div className="relative overflow-hidden rounded-3xl border border-line/90 bg-gradient-to-br from-[#FFF9EE] via-[#FDF2DE] to-[#F9E8CE] p-6 shadow-card print:border-0 print:bg-none print:p-0 print:shadow-none sm:p-8">
          <div className="flex items-start gap-4 print:hidden">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-saffron to-maroon text-white shadow-sm">
              <Landmark className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-heading text-2xl font-semibold text-maroon sm:text-3xl">
                {receipt
                  ? lang === "hi"
                    ? "सेवा दान रसीद"
                    : "Seva Offering Receipt"
                  : lang === "hi"
                    ? "अपनी सेवा समर्पित करें"
                    : "Make an Offering"}
              </h2>
              <p className="mt-1 text-[13.5px] text-muted">
                {receipt
                  ? lang === "hi"
                    ? "आप अपनी रिकॉर्ड सुरक्षा के लिए इस रसीद को प्रिंट या सेव कर सकते हैं।"
                    : "Please print or save this instant acknowledgement for your records."
                  : lang === "hi"
                    ? "सबमिट करने पर तुरंत रसीद प्राप्त होगी"
                    : "A receipt will be generated instantly on submission"}
              </p>
            </div>
          </div>

          {receipt ? (
            <div
              id="donation-receipt"
              className="mt-7 space-y-6 rounded-2xl border border-gold/50 bg-cream-light p-6 shadow-soft print:mt-0 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-saffron-deep">
                    {ASHRAM_PAYEE_NAME}
                  </p>
                  <p className="mt-1 font-heading text-lg font-semibold text-maroon">
                    {lang === "hi" ? "रसीद संख्या" : "Receipt No."}: {receipt.receiptNumber}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3f7b56]/30 bg-[#f2f8f3] px-3.5 py-1 text-[12px] font-medium text-[#2f5c40]">
                  <ShieldCheck className="h-4 w-4" strokeWidth={1.8} />
                  {receipt.createdAt}
                </span>
              </div>

              <dl className="grid gap-4 text-[13.5px] sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">
                    {lang === "hi" ? "दानदाता का नाम" : "Donor Name"}
                  </dt>
                  <dd className="mt-1 font-semibold text-maroon">{receipt.name}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">
                    {lang === "hi" ? "राशि" : "Offering Amount"}
                  </dt>
                  <dd className="mt-1 font-heading text-xl font-semibold text-maroon">
                    {formatInr(receipt.amount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">
                    {lang === "hi" ? "ईमेल" : "Email"}
                  </dt>
                  <dd className="mt-1 break-all text-ink">{receipt.email}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">
                    {lang === "hi" ? "फोन" : "Phone"}
                  </dt>
                  <dd className="mt-1 text-ink">{receipt.phone || "—"}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">
                    {lang === "hi" ? "भुगतान माध्यम" : "Payment Method"}
                  </dt>
                  <dd className="mt-1 text-ink">
                    {receipt.paymentMethod === "upi"
                      ? `UPI (${ASHRAM_UPI_ID})`
                      : `Bank Transfer (${ASHRAM_BANK_DETAILS.bank})`}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">
                    {lang === "hi" ? "सेवा का उद्देश्य" : "Purpose of Donation"}
                  </dt>
                  <dd className="mt-1 text-ink">{receipt.purposeLabel}</dd>
                </div>
              </dl>

              {receipt.thankYouEmailSent ? (
                <p className="rounded-xl border border-[#3f7b56]/25 bg-[#f2f8f3] px-4 py-3 text-[12.5px] text-[#2f5c40]">
                  {lang === "hi"
                    ? `आपकी ईमेल (${receipt.email}) पर भी सेवा धन्यवाद व रसीद विवरण भेज दिया गया है।`
                    : `A thank-you & receipt confirmation email has been sent to ${receipt.email}.`}
                </p>
              ) : receipt.emailNote ? (
                <p className="rounded-xl border border-gold/45 bg-cream px-4 py-3 text-[12.5px] text-maroon">
                  {receipt.emailNote}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-3 pt-2 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-maroon px-5 text-[13px] font-medium text-cream transition-colors hover:bg-maroon-deep"
                >
                  <Printer className="h-4 w-4" strokeWidth={1.8} />
                  {lang === "hi" ? "रसीद प्रिंट / सेव करें" : "Print / Save Receipt"}
                </button>
                <button
                  type="button"
                  onClick={handleResetReceipt}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-cream px-5 text-[13px] font-medium text-maroon transition-colors hover:border-gold hover:bg-cream-deep"
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={1.8} />
                  {lang === "hi" ? "नई सेवा अर्पित करें" : "Make Another Offering"}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
              {/* Amount selector */}
              <div>
                <p className="mb-2.5 text-[13px] font-semibold text-maroon">
                  {lang === "hi" ? "राशि (₹)" : "Amount (₹)"}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {PRESET_AMOUNTS.map((preset) => {
                    const selected = activeAmount === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handlePresetClick(preset)}
                        aria-pressed={selected}
                        className={
                          selected
                            ? "min-h-10 rounded-full bg-maroon px-4 text-[13.5px] font-semibold text-cream shadow-sm transition-all"
                            : "min-h-10 rounded-full border border-line bg-cream-light px-4 text-[13.5px] font-medium text-ink transition-colors hover:border-gold hover:bg-cream"
                        }
                      >
                        {formatInr(preset)}
                      </button>
                    );
                  })}
                  <input
                    type="number"
                    min={1}
                    value={amountInput}
                    onChange={(event) => {
                      setAmountInput(event.target.value);
                      setQrFallback(false);
                    }}
                    aria-label={lang === "hi" ? "अन्य राशि" : "Custom amount"}
                    placeholder="1100"
                    className="min-h-10 w-32 rounded-full border border-line bg-white px-4 text-[13.5px] font-medium text-ink outline-none transition-colors focus:border-saffron-deep focus:ring-2 focus:ring-gold/30"
                  />
                </div>
              </div>

              {/* Donor inputs */}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block" htmlFor="dname">
                  <span className="mb-1.5 block text-[13px] font-semibold text-maroon">
                    {lang === "hi" ? "पूरा नाम" : "Full Name"} <span className="text-saffron-deep">*</span>
                  </span>
                  <input
                    id="dname"
                    type="text"
                    required
                    maxLength={120}
                    autoComplete="name"
                    aria-invalid={status === "error" && name.trim().length < 2 ? true : undefined}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={lang === "hi" ? "आपका नाम" : "Your name"}
                    className="min-h-11 w-full rounded-xl border border-line bg-white/95 px-4 text-[13.5px] text-ink outline-none transition-colors placeholder:text-muted/55 focus:border-saffron-deep focus:ring-2 focus:ring-gold/25"
                  />
                </label>

                <label className="block" htmlFor="demail">
                  <span className="mb-1.5 block text-[13px] font-semibold text-maroon">
                    {lang === "hi" ? "ईमेल" : "Email"} <span className="text-saffron-deep">*</span>
                  </span>
                  <input
                    id="demail"
                    type="email"
                    required
                    maxLength={255}
                    autoComplete="email"
                    aria-invalid={
                      status === "error" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
                        ? true
                        : undefined
                    }
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="min-h-11 w-full rounded-xl border border-line bg-white/95 px-4 text-[13.5px] text-ink outline-none transition-colors placeholder:text-muted/55 focus:border-saffron-deep focus:ring-2 focus:ring-gold/25"
                  />
                </label>

                <label className="block" htmlFor="dphone">
                  <span className="mb-1.5 block text-[13px] font-semibold text-maroon">
                    {lang === "hi" ? "फोन (वैकल्पिक)" : "Phone (optional)"}
                  </span>
                  <input
                    id="dphone"
                    type="tel"
                    maxLength={30}
                    autoComplete="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="+91 …"
                    className="min-h-11 w-full rounded-xl border border-line bg-white/95 px-4 text-[13.5px] text-ink outline-none transition-colors placeholder:text-muted/55 focus:border-saffron-deep focus:ring-2 focus:ring-gold/25"
                  />
                </label>

                <label className="block" htmlFor="dmethod">
                  <span className="mb-1.5 block text-[13px] font-semibold text-maroon">
                    {lang === "hi" ? "भुगतान माध्यम" : "Payment Method"}
                  </span>
                  <select
                    id="dmethod"
                    value={paymentMethod}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value === "bank" ? "bank" : "upi")
                    }
                    className="min-h-11 w-full rounded-xl border border-saffron-deep/60 bg-white/95 px-4 text-[13.5px] font-medium text-ink outline-none transition-colors focus:border-saffron-deep focus:ring-2 focus:ring-gold/25"
                  >
                    <option value="upi">UPI</option>
                    <option value="bank">
                      {lang === "hi" ? "बैंक ट्रांसफर" : "Bank Transfer"}
                    </option>
                  </select>
                </label>
              </div>

              <label className="block" htmlFor="purpose">
                <span className="mb-1.5 block text-[13px] font-semibold text-maroon">
                  {lang === "hi" ? "दान का उद्देश्य" : "Purpose of Donation"}
                </span>
                <select
                  id="purpose"
                  value={purposeValue}
                  onChange={(event) => {
                    setPurposeValue(event.target.value);
                    setQrFallback(false);
                  }}
                  className="min-h-11 w-full rounded-xl border border-line bg-white/95 px-4 text-[13.5px] text-ink outline-none transition-colors focus:border-saffron-deep focus:ring-2 focus:ring-gold/25"
                >
                  {purposeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label[lang]}
                    </option>
                  ))}
                </select>
              </label>

              {status === "error" && errorMessage && (
                <p
                  role="alert"
                  className="rounded-xl border border-maroon/25 bg-maroon/[0.06] px-4 py-3 text-[13px] text-maroon"
                >
                  {errorMessage}
                </p>
              )}

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-saffron via-[#b5451d] to-maroon px-6 text-[14.5px] font-semibold text-white shadow-gold transition-all hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-75"
                >
                  {status === "sending" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                      {lang === "hi" ? "रसीद तैयार की जा रही है…" : "Generating Receipt…"}
                    </>
                  ) : (
                    <>
                      <Heart className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      {lang === "hi"
                        ? `आगे बढ़ें व रसीद प्राप्त करें · ${formatInr(activeAmount)}`
                        : `Proceed & Get Receipt · ${formatInr(activeAmount)}`}
                    </>
                  )}
                </button>
                <p className="mt-3 text-center text-[12px] leading-5 text-muted">
                  {lang === "hi"
                    ? "बाईं ओर दिए गए UPI या बैंक ट्रांसफर विवरण से भुगतान पूर्ण करें। सबमिट करते ही तुरंत रसीद बन जाएगी — कृपया अपने रिकॉर्ड के लिए इसे प्रिंट या सेव कर लें।"
                    : "Complete payment via UPI or bank transfer using the details on the left. Your receipt is generated instantly — please print or save it for your records."}
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
