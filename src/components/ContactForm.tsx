"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import type { Lang, SiteSettings } from "@/lib/types";
import { localizedPath } from "@/lib/site";
import { ui } from "@/lib/ui";
import { cn } from "@/lib/utils";

type FormState = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  consent: boolean;
  website: string;
};

const initialState: FormState = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
  consent: false,
  website: "",
};

export function ContactForm({
  lang,
  siteSettings,
}: {
  lang: Lang;
  siteSettings: SiteSettings;
}) {
  const [form, setForm] = useState<FormState>(initialState);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error" | "unavailable">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (status !== "idle") setStatus("idle");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setStatus("error");
      setErrorMessage(ui.contactForm.validation[lang]);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setStatus("error");
      setErrorMessage(ui.contactForm.validation[lang]);
      return;
    }
    if (!form.consent) {
      setStatus("error");
      setErrorMessage(ui.contactForm.consentRequired[lang]);
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, lang }),
      });

      if (response.status === 503) {
        setStatus("unavailable");
        return;
      }
      if (!response.ok) {
        throw new Error("Request failed");
      }
      setStatus("success");
      setForm(initialState);
    } catch {
      setStatus("error");
      setErrorMessage(ui.contactForm.error[lang]);
    }
  };

  return (
    <div className="rounded-3xl border border-line bg-cream-light p-6 shadow-soft sm:p-8">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-saffron-deep">
          <Send className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-heading text-2xl font-semibold text-maroon">
            {ui.contactForm.title[lang]}
          </h2>
          <p className="mt-2 text-[12px] leading-6 text-muted">
            {ui.contactForm.description[lang]}
          </p>
        </div>
      </div>

      {status === "success" ? (
        <div className="mt-7 rounded-2xl border border-[#3f7b56]/25 bg-[#f2f8f3] p-5" role="status">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#3f7b56]" strokeWidth={1.8} aria-hidden="true" />
            <p className="text-[13px] leading-6 text-[#2f5c40]">{ui.contactForm.success[lang]}</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium text-maroon">
                {ui.contactForm.name[lang]} <span className="text-saffron-deep">*</span>
              </span>
              <input
                type="text"
                name="name"
                required
                autoComplete="name"
                aria-invalid={status === "error" && !form.name.trim() ? true : undefined}
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder={ui.contactForm.namePlaceholder[lang]}
                className="min-h-11 w-full rounded-xl border border-line bg-cream px-3.5 text-[13px] text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-gold-dark focus:ring-2 focus:ring-gold/20"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium text-maroon">
                {ui.contactForm.email[lang]} <span className="text-saffron-deep">*</span>
              </span>
              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                aria-invalid={
                  status === "error" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
                    ? true
                    : undefined
                }
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                placeholder={ui.contactForm.emailPlaceholder[lang]}
                className="min-h-11 w-full rounded-xl border border-line bg-cream px-3.5 text-[13px] text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-gold-dark focus:ring-2 focus:ring-gold/20"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium text-maroon">
                {ui.contactForm.phone[lang]}
              </span>
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                value={form.phone}
                onChange={(event) => update("phone", event.target.value)}
                placeholder={ui.contactForm.phonePlaceholder[lang]}
                className="min-h-11 w-full rounded-xl border border-line bg-cream px-3.5 text-[13px] text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-gold-dark focus:ring-2 focus:ring-gold/20"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium text-maroon">
                {ui.contactForm.subject[lang]} <span className="text-saffron-deep">*</span>
              </span>
              <input
                type="text"
                name="subject"
                required
                aria-invalid={status === "error" && !form.subject.trim() ? true : undefined}
                value={form.subject}
                onChange={(event) => update("subject", event.target.value)}
                placeholder={ui.contactForm.subjectPlaceholder[lang]}
                className="min-h-11 w-full rounded-xl border border-line bg-cream px-3.5 text-[13px] text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-gold-dark focus:ring-2 focus:ring-gold/20"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-maroon">
              {ui.contactForm.message[lang]} <span className="text-saffron-deep">*</span>
            </span>
            <textarea
              name="message"
              required
              rows={5}
              aria-invalid={status === "error" && !form.message.trim() ? true : undefined}
              value={form.message}
              onChange={(event) => update("message", event.target.value)}
              placeholder={ui.contactForm.messagePlaceholder[lang]}
              className="w-full resize-y rounded-xl border border-line bg-cream px-3.5 py-3 text-[13px] leading-6 text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-gold-dark focus:ring-2 focus:ring-gold/20"
            />
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line/80 bg-cream/60 p-3">
            <input
              type="checkbox"
              name="consent"
              checked={form.consent}
              onChange={(event) => update("consent", event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-maroon"
            />
            <span className="text-[11px] leading-5 text-muted">
              {ui.contactForm.consent[lang]}{" "}
              <Link
                href={localizedPath(lang, "/privacy")}
                className="text-maroon underline decoration-gold/50 underline-offset-2 hover:text-saffron-deep"
              >
                {ui.footer.privacy[lang]}
              </Link>
            </span>
          </label>

          <div className="hidden" aria-hidden="true">
            <label>
              Website
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(event) => update("website", event.target.value)}
              />
            </label>
          </div>

          {(status === "error" || status === "unavailable") && (
            <div className="rounded-xl border border-maroon/20 bg-maroon/[0.04] p-3" role="alert">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-maroon" strokeWidth={1.8} aria-hidden="true" />
                <p className="text-[11px] leading-5 text-maroon">
                  {status === "unavailable"
                    ? ui.contactForm.unavailable[lang]
                    : errorMessage || ui.contactForm.error[lang]}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-3 pl-6 text-[11px]">
                <a
                  href={`mailto:${siteSettings.email}`}
                  className="text-maroon underline decoration-gold/60 underline-offset-2"
                >
                  {siteSettings.email}
                </a>
                <a
                  href={`tel:${siteSettings.phoneHref}`}
                  className="text-maroon underline decoration-gold/60 underline-offset-2"
                >
                  {siteSettings.phone}
                </a>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] leading-5 text-muted/75">
              {ui.contactForm.privacyNote[lang]}
            </p>
            <button
              type="submit"
              disabled={status === "sending"}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-maroon bg-maroon px-6 text-[12px] font-medium text-cream transition-colors hover:border-maroon-deep hover:bg-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70",
              )}
            >
              {status === "sending" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.8} aria-hidden="true" />
                  {ui.contactForm.sending[lang]}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                  {ui.contactForm.submit[lang]}
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
