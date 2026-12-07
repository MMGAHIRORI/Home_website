"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  Info,
  Loader2,
  Send,
} from "lucide-react";
import { donatePage } from "@/content/pages";
import type { Lang } from "@/lib/types";

export function DonateForm({
  lang,
  purposes,
}: {
  lang: Lang;
  purposes?: string[];
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [thankYouSent, setThankYouSent] = useState(false);
  const purposeOptions = purposes && purposes.length > 0 ? purposes : donatePage.purposes[lang];

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    const formEl = event.currentTarget;
    const formData = new FormData(formEl);
    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");
    const phone = String(formData.get("phone") ?? "");
    const purpose = String(formData.get("purpose") ?? "");
    const message = String(formData.get("message") ?? "");

    if (!name.trim() || !email.trim() || !purpose.trim() || !message.trim()) {
      setStatus("error");
      setErrorMessage(
        lang === "hi"
          ? "कृपया सभी आवश्यक फ़ील्ड भरें।"
          : "Please complete all required fields.",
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

    if (message.trim().length < 10) {
      setStatus("error");
      setErrorMessage(
        lang === "hi"
          ? "कृपया कम से कम 10 अक्षरों का संदेश लिखें।"
          : "Please write a message of at least 10 characters.",
      );
      return;
    }

    setStatus("sending");

    try {
      const response = await fetch("/api/donate-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, purpose, message, lang }),
      });

      if (response.status === 503) {
        setStatus("error");
        setErrorMessage(
          lang === "hi"
            ? "दान पूछताछ सेवा अभी उपलब्ध नहीं है। कृपया सीधे फोन/ईमेल से संपर्क करें।"
            : "The donation enquiry service is not available right now. Please contact us directly by phone or email.",
        );
        return;
      }
      if (response.status === 429) {
        setStatus("error");
        setErrorMessage(
          lang === "hi"
            ? "बहुत अधिक अनुरोध भेजे गए हैं। कृपया कुछ समय बाद पुनः प्रयास करें।"
            : "Too many enquiries sent. Please try again after a few minutes.",
        );
        return;
      }
      if (!response.ok) {
        throw new Error("Request failed");
      }
      const result = (await response.json().catch(() => ({}))) as {
        thankYouEmailSent?: boolean;
      };
      setThankYouSent(Boolean(result.thankYouEmailSent));
      formEl.reset();
      setStatus("success");
    } catch {
      setStatus("error");
      setErrorMessage(
        lang === "hi"
          ? "पूछताछ भेजते समय त्रुटि हुई। कृपया पुनः प्रयास करें।"
          : "An error occurred while sending your enquiry. Please try again.",
      );
    }
  };

  return (
    <div className="rounded-3xl border border-line bg-cream-light p-6 shadow-soft sm:p-8">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-saffron-deep">
          <Info className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-heading text-2xl font-semibold text-maroon">
            {lang === "hi" ? "दान पूछताछ भेजें" : "Send a donation enquiry"}
          </h2>
          <p className="mt-2 text-[12px] leading-6 text-muted">
            {lang === "hi"
              ? "भंडारा, अन्नदान, उत्सव या किसी अन्य सेवा के लिए सहयोग की इच्छा हो तो यह फ़ॉर्म भरें।"
              : "Use this form to enquire about supporting bhandara, annadan, festivals or any other seva."}
          </p>
        </div>
      </div>

      {status === "success" ? (
        <div className="mt-7 rounded-2xl border border-[#3f7b56]/25 bg-[#f2f8f3] p-5" role="status">
          <div className="flex items-start gap-3">
            <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#3f7b56]" strokeWidth={1.8} aria-hidden="true" />
            <p className="text-[13px] leading-6 text-[#2f5c40]">
              {thankYouSent
                ? lang === "hi"
                  ? "धन्यवाद। आपकी पूछताछ आश्रम तक पहुँच गई है और आपके ईमेल पर एक धन्यवाद संदेश भेज दिया गया है।"
                  : "Thank you. Your enquiry has reached the Ashram, and a thank-you email has been sent to your inbox."
                : lang === "hi"
                  ? "धन्यवाद। आपकी पूछताछ आश्रम तक पहुँच गई है।"
                  : "Thank you. Your enquiry has reached the Ashram."}
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium text-maroon">
                {lang === "hi" ? "आपका नाम" : "Your name"} <span className="text-saffron-deep">*</span>
              </span>
              <input
                type="text"
                name="name"
                required
                autoComplete="name"
                placeholder={lang === "hi" ? "अपना पूरा नाम लिखें" : "Enter your full name"}
                className="min-h-11 w-full rounded-xl border border-line bg-cream px-3.5 text-[13px] text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-gold-dark focus:ring-2 focus:ring-gold/20"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium text-maroon">
                {lang === "hi" ? "ईमेल पता" : "Email address"} <span className="text-saffron-deep">*</span>
              </span>
              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="min-h-11 w-full rounded-xl border border-line bg-cream px-3.5 text-[13px] text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-gold-dark focus:ring-2 focus:ring-gold/20"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium text-maroon">
                {lang === "hi" ? "फोन नंबर (वैकल्पिक)" : "Phone number (optional)"}
              </span>
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                placeholder="+91"
                className="min-h-11 w-full rounded-xl border border-line bg-cream px-3.5 text-[13px] text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-gold-dark focus:ring-2 focus:ring-gold/20"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium text-maroon">
                {lang === "hi" ? "सेवा का उद्देश्य" : "Purpose of seva"} <span className="text-saffron-deep">*</span>
              </span>
              <select
                name="purpose"
                required
                className="min-h-11 w-full rounded-xl border border-line bg-cream px-3.5 text-[13px] text-ink outline-none transition-colors focus:border-gold-dark focus:ring-2 focus:ring-gold/20"
              >
                <option value="">
                  {lang === "hi"
                    ? "एक उद्देश्य चुनें"
                    : "Select a purpose"}
                </option>
                {purposeOptions.map((p, i) => (
                  <option key={`${p}-${i}`} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-maroon">
              {lang === "hi" ? "आपका संदेश" : "Your message"} <span className="text-saffron-deep">*</span>
            </span>
            <textarea
              name="message"
              required
              rows={4}
              placeholder={lang === "hi" ? "आप कितना सहयोग करना चाहते हैं, कृपया बताएं…" : "Please tell us how you would like to support…"}
              className="w-full resize-y rounded-xl border border-line bg-cream px-3.5 py-3 text-[13px] leading-6 text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-gold-dark focus:ring-2 focus:ring-gold/20"
            />
          </label>

          {status === "error" && (
            <div className="rounded-xl border border-maroon/20 bg-maroon/[0.04] p-3" role="alert">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-maroon" strokeWidth={1.8} aria-hidden="true" />
                <p className="text-[11px] leading-5 text-maroon">
                  {errorMessage}
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] leading-5 text-muted/75">
              {lang === "hi"
                ? "आपकी जानकारी केवल आपके पूछताछ के उत्तर के लिए उपयोग की जाएगी।"
                : "Your information will be used only to respond to your enquiry."}
            </p>
            <button
              type="submit"
              disabled={status === "sending"}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-maroon bg-maroon px-6 text-[12px] font-medium text-cream transition-colors hover:border-maroon-deep hover:bg-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {status === "sending" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.8} aria-hidden="true" />
                  {lang === "hi" ? "भेजा जा रहा है…" : "Sending…"}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                  {lang === "hi" ? "पूछताछ भेजें" : "Send enquiry"}
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
