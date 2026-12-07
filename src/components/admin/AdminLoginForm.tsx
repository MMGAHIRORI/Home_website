"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
} from "lucide-react";

import { signInAction } from "@/lib/admin/actions";
import type { LoginState } from "@/lib/admin/types";
import type { Lang } from "@/lib/types";

const initialState: LoginState = {};

function SubmitButton({ lang }: { lang: Lang }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-maroon px-6 text-[12px] font-medium text-cream transition-colors hover:bg-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream-light disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending ? (
        <Loader2
          className="h-4 w-4 animate-spin"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      ) : (
        <LogIn className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      )}
      {lang === "hi" ? "सुरक्षित साइन इन" : "Secure sign in"}
    </button>
  );
}

export function AdminLoginForm({ lang }: { lang: Lang }) {
  const [state, formAction] = useActionState(signInAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="lang" value={lang} />

      <div>
        <label
          htmlFor="admin-email"
          className="mb-1.5 block text-[11px] font-medium text-maroon"
        >
          {lang === "hi" ? "प्रशासक ईमेल" : "Administrator email"}
        </label>
        <input
          id="admin-email"
          type="email"
          name="email"
          required
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="admin@example.com"
          aria-describedby={state.error ? "admin-login-error" : undefined}
          className="min-h-12 w-full rounded-xl border border-line bg-cream px-4 text-[13px] text-ink outline-none transition-colors placeholder:text-muted/40 focus:border-gold-dark focus:ring-2 focus:ring-gold/20"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-1.5 block text-[11px] font-medium text-maroon"
        >
          {lang === "hi" ? "पासवर्ड" : "Password"}
        </label>
        <div className="relative">
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            name="password"
            required
            autoComplete="current-password"
            aria-describedby={state.error ? "admin-login-error" : undefined}
            className="min-h-12 w-full rounded-xl border border-line bg-cream px-4 pr-12 text-[13px] text-ink outline-none transition-colors focus:border-gold-dark focus:ring-2 focus:ring-gold/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:text-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            aria-label={
              showPassword
                ? lang === "hi"
                  ? "पासवर्ड छिपाएँ"
                  : "Hide password"
                : lang === "hi"
                  ? "पासवर्ड दिखाएँ"
                  : "Show password"
            }
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {state.error && (
        <p
          id="admin-login-error"
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-maroon/25 bg-maroon/[0.05] p-3 text-[11px] leading-5 text-maroon"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          {state.error}
        </p>
      )}

      <SubmitButton lang={lang} />

      <p className="text-center text-[10px] leading-5 text-muted/70">
        {lang === "hi"
          ? "सत्र सुरक्षित कुकीज़ में रखा जाता है और हर अनुरोध पर सत्यापित होता है।"
          : "Your session is stored in secure cookies and verified on every request."}
      </p>
    </form>
  );
}
