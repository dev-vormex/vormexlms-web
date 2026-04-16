"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { getApiBaseUrl } from "@/lib/api";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/client";

type GoogleExchangeResponse = {
  accessToken: string;
  idToken: string;
};

type GoogleAuthCompleteClientProps = {
  nextPath: string;
};

export function GoogleAuthCompleteClient({
  nextPath,
}: GoogleAuthCompleteClientProps) {
  const router = useRouter();
  const [message, setMessage] = useState("Finalizing your Google sign-in.");

  useEffect(() => {
    let cancelled = false;

    async function completeGoogleSignIn() {
      if (!hasSupabaseEnv()) {
        router.replace("/auth?error=missing-config");
        return;
      }

      try {
        const exchangeResponse = await fetch(
          `${getApiBaseUrl()}/api/v1/auth/google/exchange`,
          {
            cache: "no-store",
            credentials: "include",
          },
        );

        if (!exchangeResponse.ok) {
          router.replace("/auth?error=google-oauth");
          return;
        }

        const { accessToken, idToken } =
          (await exchangeResponse.json()) as GoogleExchangeResponse;

        if (cancelled) {
          return;
        }

        const supabase = createClient();
        const { error } = await supabase.auth.signInWithIdToken({
          access_token: accessToken,
          provider: "google",
          token: idToken,
        });

        if (error) {
          router.replace("/auth?error=google-oauth");
          return;
        }

        setMessage("Google sign-in complete. Redirecting to your dashboard.");
        router.replace(nextPath);
      } catch {
        router.replace("/auth?error=google-oauth");
      }
    }

    completeGoogleSignIn();

    return () => {
      cancelled = true;
    };
  }, [nextPath, router]);

  return (
    <main className="landing-theme relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-12 text-foreground">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.16),transparent_36%),linear-gradient(135deg,rgba(1,7,17,0.12),rgba(1,7,17,0.82)_55%)]" />
      <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-cyan-300/10 blur-3xl" />
      <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-white/8 blur-3xl" />

      <div className="liquid-glass relative z-10 w-full max-w-lg rounded-[2rem] border border-white/15 bg-white/8 p-5 shadow-[0_32px_100px_rgba(5,12,27,0.45)] sm:p-6">
        <div className="rounded-[1.7rem] border border-white/10 bg-slate-950/45 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/12 bg-white/8 text-white/75">
            <LoaderCircle className="h-6 w-6 animate-spin" />
          </div>

          <p className="mt-6 text-xs uppercase tracking-[0.35em] text-white/45">
            GOOGLE AUTH
          </p>
          <h1
            className="mt-4 text-4xl leading-none text-white sm:text-[3rem]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            One moment.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/68 sm:text-[15px]">
            {message}
          </p>
        </div>
      </div>
    </main>
  );
}
