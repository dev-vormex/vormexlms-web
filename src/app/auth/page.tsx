import Link from "next/link";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { ArrowLeft, Sparkles } from "lucide-react";

import { AuthPanel } from "@/components/auth/auth-panel";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Vormex LMS | Sign In",
  description: "Sign in to access your courses, lessons, and learning dashboard.",
};

function getAuthProvider(user: User | null) {
  if (!user) {
    return null;
  }

  const providers = Array.isArray(user.app_metadata?.providers)
    ? user.app_metadata.providers
    : [];
  const primaryProvider = user.app_metadata?.provider;

  if (primaryProvider === "google" || providers.includes("google")) {
    return "google" as const;
  }

  return "supabase" as const;
}

export default async function AuthPage() {
  const isEmailAuthConfigured = hasSupabaseEnv();
  let userEmail: string | null = null;
  let authProvider: "google" | "supabase" | null = null;

  if (isEmailAuthConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    userEmail = user?.email ?? null;
    authProvider = getAuthProvider(user);

    if (user) {
      redirect("/dashboard");
    }
  }

  return (
    <main className="landing-theme relative min-h-screen overflow-hidden bg-background text-foreground">
      <video
        className="absolute inset-0 hidden h-full w-full object-cover opacity-35 md:block"
        src="/landing-hero.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.16),transparent_36%),linear-gradient(135deg,rgba(1,7,17,0.12),rgba(1,7,17,0.82)_55%)]" />
      <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-cyan-300/10 blur-3xl" />
      <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-white/8 blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-8 sm:px-8 lg:px-10">
        <div className="flex items-center justify-between gap-4">
          <ButtonBackLink />
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/6 px-4 py-2 text-xs uppercase tracking-[0.3em] text-white/58 sm:flex">
            <Sparkles className="h-3.5 w-3.5" />
            Learning Access
          </div>
        </div>

        <div className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <section className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.42em] text-white/48">
              LMS SIGN-IN EXPERIENCE
            </p>

            <h1
              className="mt-6 max-w-4xl text-[clamp(3rem,7vw,6rem)] leading-[0.92] tracking-[-0.04em] text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Enter your learning
              <span className="block text-white/72">space with focus.</span>
            </h1>

            <p className="mt-8 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              Sign in to reach your LMS dashboard, continue active courses,
              review lessons, track progress, and manage learning from one
              quiet, consistent entry point.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <ThemeNote
                eyebrow="Students"
                title="Resume courses instantly"
                body="Use Google or email to jump back into enrolled classes, lessons, and progress tracking."
              />
              <ThemeNote
                eyebrow="Instructors"
                title="Manage content with the same login"
                body="The same access layer will support course creation, lesson publishing, and learner management."
              />
            </div>
          </section>

          <section className="flex justify-center lg:justify-end">
            <AuthPanel
              authProvider={authProvider}
              isEmailAuthConfigured={isEmailAuthConfigured}
              userEmail={userEmail}
            />
          </section>
        </div>
      </div>
    </main>
  );
}

function ButtonBackLink() {
  return (
    <Link
      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-white/74 transition hover:bg-white/12 hover:text-white"
      href="/"
    >
      <ArrowLeft className="h-4 w-4" />
      Back to Landing
    </Link>
  );
}

type ThemeNoteProps = {
  eyebrow: string;
  title: string;
  body: string;
};

function ThemeNote({ eyebrow, title, body }: ThemeNoteProps) {
  return (
    <div className="rounded-[1.6rem] border border-white/10 bg-white/6 p-5">
      <p className="text-xs uppercase tracking-[0.28em] text-white/45">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-lg text-white">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-white/64">{body}</p>
    </div>
  );
}
