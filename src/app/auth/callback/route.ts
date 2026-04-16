import { NextRequest, NextResponse } from "next/server";

import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";

const emailOtpTypes = new Set([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
] as const);

type EmailOtpType =
  | "signup"
  | "invite"
  | "magiclink"
  | "recovery"
  | "email_change"
  | "email";

function getSafeNextPath(next: string | null) {
  if (!next || !next.startsWith("/")) {
    return "/dashboard";
  }

  return next;
}

function isEmailOtpType(value: string | null): value is EmailOtpType {
  return value !== null && emailOtpTypes.has(value as EmailOtpType);
}

function getRedirectTarget(request: NextRequest, next: string) {
  const requestUrl = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocalEnv = process.env.NODE_ENV === "development";

  if (!isLocalEnv && forwardedHost) {
    return new URL(next, `https://${forwardedHost}`);
  }

  return new URL(next, requestUrl.origin);
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type");
  const callbackError = requestUrl.searchParams.get("error");
  const next = getSafeNextPath(requestUrl.searchParams.get("next"));

  if (!hasSupabaseEnv()) {
    return NextResponse.redirect(
      new URL("/auth?error=missing-config", requestUrl.origin),
    );
  }

  if (callbackError) {
    return NextResponse.redirect(
      new URL("/auth?error=oauth-callback", requestUrl.origin),
    );
  }

  if (code) {
    const response = NextResponse.redirect(getRedirectTarget(request, next));
    const supabase = createRouteHandlerClient(request, response);
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      return NextResponse.redirect(
        new URL("/auth?error=oauth-callback", requestUrl.origin),
      );
    }

    return response;
  }

  if (tokenHash && isEmailOtpType(type)) {
    const response = NextResponse.redirect(getRedirectTarget(request, next));
    const supabase = createRouteHandlerClient(request, response);
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });

    if (error) {
      return NextResponse.redirect(
        new URL("/auth?error=email-callback", requestUrl.origin),
      );
    }

    return response;
  }

  return NextResponse.redirect(
    new URL("/auth?error=missing-code", requestUrl.origin),
  );
}
