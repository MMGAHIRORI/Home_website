"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import type { LoginState } from "@/lib/admin/types";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { isLang } from "@/lib/utils";
import type { Lang } from "@/lib/types";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(200),
  lang: z.string(),
});

const MAX_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; resetAt: number }>();

function copy(lang: Lang) {
  return lang === "hi"
    ? {
        invalid:
          "कृपया मान्य ईमेल और पासवर्ड दर्ज करें।",
        rateLimited:
          "बहुत अधिक साइन-इन प्रयास हुए हैं। कृपया 15 मिनट बाद पुनः प्रयास करें।",
        notConfigured:
          "Supabase कॉन्फ़िगर नहीं है। कृपया व्यवस्थापक से संपर्क करें।",
        invalidCredentials:
          "ईमेल या पासवर्ड सही नहीं है। कृपया पुनः प्रयास करें।",
        notAdmin:
          "यह खाता प्रशासक सूची में नहीं है। कृपया अधिकृत खाते से साइन इन करें।",
        generic:
          "साइन इन नहीं हो सका। कृपया कुछ समय बाद पुनः प्रयास करें।",
      }
    : {
        invalid: "Please enter a valid email address and password.",
        rateLimited:
          "Too many sign-in attempts. Please try again after 15 minutes.",
        notConfigured:
          "Supabase is not configured. Please contact the site administrator.",
        invalidCredentials:
          "The email or password is incorrect. Please try again.",
        notAdmin:
          "This account is not on the administrator allow-list. Please sign in with an authorised account.",
        generic:
          "Sign-in could not be completed. Please try again in a moment.",
      };
}

function readLang(formData: FormData): Lang {
  const value = String(formData.get("lang") ?? "");
  return isLang(value) ? value : "hi";
}

function clientKey(ip: string, email: string) {
  return `${ip}:${email.toLowerCase()}`;
}

function isRateLimited(key: string) {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || now > entry.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + ATTEMPT_WINDOW_MS });
  } else {
    entry.count += 1;
  }

  // Keep the in-memory map bounded on long-running servers.
  if (attempts.size > 500) {
    for (const [candidate, value] of attempts) {
      if (now > value.resetAt) attempts.delete(candidate);
    }
  }
}

async function requestIp() {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headerStore.get("x-real-ip")?.trim() || "unknown";
}

export async function signInAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const lang = readLang(formData);
  const text = copy(lang);

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    lang: formData.get("lang"),
  });

  if (!parsed.success) {
    return { error: text.invalid };
  }

  if (!isSupabaseConfigured) {
    return { error: text.notConfigured };
  }

  const key = clientKey(await requestIp(), parsed.data.email);

  if (isRateLimited(key)) {
    return { error: text.rateLimited };
  }

  const supabase = await createSupabaseAuthServerClient();
  if (!supabase) {
    return { error: text.notConfigured };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    recordFailure(key);
    return { error: text.invalidCredentials };
  }

  const { data: membership, error: membershipError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (membershipError || !membership) {
    // Do not leave a valid session behind for an unauthorised account.
    await supabase.auth.signOut();
    return { error: text.notAdmin };
  }

  attempts.delete(key);
  redirect(`/${lang}/admin`);
}

export async function signOutAction(formData: FormData) {
  const lang = readLang(formData);
  const supabase = await createSupabaseAuthServerClient();
  await supabase?.auth.signOut();
  redirect(`/${lang}/admin/login`);
}
