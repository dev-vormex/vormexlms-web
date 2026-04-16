import { NextRequest, NextResponse } from "next/server";

function getSafeNextPath(next: string | null) {
  if (!next || !next.startsWith("/")) {
    return "/dashboard";
  }

  return next;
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
  const next = getSafeNextPath(requestUrl.searchParams.get("next"));

  return NextResponse.redirect(
    getRedirectTarget(request, `/auth/google/complete?next=${encodeURIComponent(next)}`),
  );
}
