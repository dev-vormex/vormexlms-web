import { NextResponse, type NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/middleware";

function isDashboardRoute(pathname: string) {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
}

function isProtectedAppRoute(pathname: string) {
  const routePrefixes = [
    "/dashboard",
    "/courses",
    "/manage",
    "/lessons",
    "/assignments",
    "/gifts",
    "/vormex-ai",
    "/codevx",
  ];

  return routePrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isPrefetchRequest(request: NextRequest) {
  return (
    request.headers.get("purpose") === "prefetch" ||
    request.headers.has("next-router-prefetch")
  );
}

function requiresSessionMiddleware(pathname: string) {
  return pathname === "/auth" || isProtectedAppRoute(pathname);
}

function copyResponseState(from: NextResponse, to: NextResponse) {
  from.headers.forEach((value, key) => {
    if (key.toLowerCase().startsWith("x-middleware-")) {
      return;
    }

    to.headers.set(key, value);
  });

  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie);
  });

  return to;
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!requiresSessionMiddleware(pathname) || isPrefetchRequest(request)) {
    return NextResponse.next();
  }

  const { response, user } = await updateSession(request);

  if (pathname === "/auth" && user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/dashboard";
    redirectUrl.search = "";

    return copyResponseState(response, NextResponse.redirect(redirectUrl));
  }

  if (isDashboardRoute(pathname) && !user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/auth";
    redirectUrl.search = "";
    redirectUrl.searchParams.set("next", `${pathname}${search}`);

    return copyResponseState(response, NextResponse.redirect(redirectUrl));
  }

  return response;
}

export const config = {
  matcher: [
    "/auth",
    "/dashboard/:path*",
    "/courses/:path*",
    "/manage/:path*",
    "/lessons/:path*",
    "/assignments/:path*",
    "/gifts/:path*",
    "/vormex-ai/:path*",
    "/codevx/:path*",
  ],
};
