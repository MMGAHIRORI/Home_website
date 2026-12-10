"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import type { LoginState } from "@/lib/admin/types";
import {
  checkLoginThrottle,
  clearLoginFailures,
  logSecurityEvent,
  maskEmail,
  recordLoginFailure,
} from "@/lib/admin/login-throttle";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { isLang } from "@/lib/utils";
import type { Lang } from "@/lib/types";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(200),
  lang: z.string(),
});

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
  const ip = await requestIp();

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    lang: formData.get("lang"),
  });

  if (!parsed.success) {
    const throttle = await checkLoginThrottle(ip);
    if (throttle.limited) {
      logSecurityEvent("rate_limited", {
        bucket: "network",
        retryAfterSeconds: throttle.retryAfterSeconds,
        ipAvailable: ip !== "unknown" ? "yes" : "no",
      });
      return { error: text.rateLimited };
    }
    await recordLoginFailure(ip);
    return { error: text.invalid };
  }

  if (!isSupabaseConfigured) {
    return { error: text.notConfigured };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const throttle = await checkLoginThrottle(ip, email);

  if (throttle.limited) {
    logSecurityEvent("rate_limited", {
      account: maskEmail(email),
      retryAfterSeconds: throttle.retryAfterSeconds,
    });
    return { error: text.rateLimited };
  }

  const supabase = await createSupabaseAuthServerClient();
  if (!supabase) {
    return { error: text.notConfigured };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    await recordLoginFailure(ip, email);
    logSecurityEvent("invalid_credentials", {
      account: maskEmail(email),
    });
    return { error: text.invalidCredentials };
  }

  const membership = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (membership.error) {
    // A transient allow-list lookup failure is not proof that the account is
    // unauthorised. Close the fresh session and ask the user to retry.
    await supabase.auth.signOut();
    logSecurityEvent("membership_check_failed", {
      account: maskEmail(email),
    });
    return { error: text.generic };
  }

  if (!membership.data) {
    // Do not leave a valid session behind for an unauthorised account.
    await supabase.auth.signOut();
    await recordLoginFailure(ip, email);
    logSecurityEvent("not_allow_listed", {
      account: maskEmail(email),
    });
    return { error: text.notAdmin };
  }

  await clearLoginFailures(ip, email);
  logSecurityEvent("success", { account: maskEmail(email) });
  redirect(`/${lang}/admin`);
}

export async function signOutAction(formData: FormData) {
  const lang = readLang(formData);
  const supabase = await createSupabaseAuthServerClient();
  await supabase?.auth.signOut();
  redirect(`/${lang}/admin/login`);
}
