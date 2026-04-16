"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  LogOut,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { getApiBaseUrl } from "@/lib/api";
import { createClient } from "@/lib/supabase/client";

type AuthPanelProps = {
  authProvider: "google" | "supabase" | null;
  isEmailAuthConfigured: boolean;
  userEmail: string | null;
};

type StatusState = {
  tone: "error" | "info" | "success";
  message: string;
} | null;

type BusyAction = "email" | "google" | "signout" | null;

const authMessages: Record<string, string> = {
  "missing-config":
    "Supabase configuration is missing on the web app. Add the public keys to .env.local and try again.",
  "missing-code":
    "The authentication callback was incomplete. Please try the sign-in flow again.",
  "oauth-callback":
    "We couldn't complete the Supabase auth handshake. Please try again.",
  "email-callback":
    "We couldn't verify that email sign-in or confirmation link. Please request a new one and try again.",
  "google-config":
    "Google sign-in is not configured on the backend yet. Add the Google client ID and secret, then try again.",
  "google-oauth":
    "We couldn't complete the Google sign-in handshake. Please try again.",
};

const PASSWORD_HINT =
  "Use at least 8 characters to secure your student or instructor account.";

function GoogleMark() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M21.8 12.23c0-.76-.07-1.49-.2-2.2H12v4.16h5.5a4.7 4.7 0 0 1-2.04 3.09v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.61Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.75 0 5.05-.91 6.73-2.46l-3.3-2.56c-.91.61-2.08.97-3.43.97-2.64 0-4.87-1.78-5.67-4.18H2.93v2.64A10 10 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.33 13.77a5.98 5.98 0 0 1 0-3.54V7.59H2.93a10 10 0 0 0 0 8.82l3.4-2.64Z"
        fill="#FBBC05"
      />
      <path
        d="M12 6.05c1.49 0 2.83.51 3.88 1.51l2.91-2.91C17.05 3.03 14.75 2 12 2A10 10 0 0 0 2.93 7.59l3.4 2.64c.8-2.4 3.03-4.18 5.67-4.18Z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function AuthPanel({
  authProvider,
  isEmailAuthConfigured,
  userEmail,
}: AuthPanelProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<StatusState>(null);
  const [busyAction, setBusyAction] = useState<BusyAction>(null);
  const [isOpeningDashboard, setIsOpeningDashboard] = useState(false);
  const hasStartedDashboardTransitionRef = useRef(false);
  const dashboardNavigationRef = useRef<() => void>(() => {});

  const callbackError = searchParams.get("error");

  const activeNotice = useMemo(() => {
    if (status) {
      return status;
    }

    if (callbackError && authMessages[callbackError]) {
      return {
        tone: "error" as const,
        message: authMessages[callbackError],
      };
    }

    return null;
  }, [callbackError, status]);

  const authRedirectTo =
    typeof window === "undefined"
      ? "/auth/callback?next=/dashboard"
      : `${window.location.origin}/auth/callback?next=/dashboard`;
  const apiBaseUrl = getApiBaseUrl();

  useEffect(() => {
    router.prefetch("/dashboard");
  }, [router]);

  const beginDashboardNavigation = () => {
    if (hasStartedDashboardTransitionRef.current) {
      return;
    }

    hasStartedDashboardTransitionRef.current = true;
    setIsOpeningDashboard(true);
    router.replace("/dashboard");
  };
  dashboardNavigationRef.current = beginDashboardNavigation;

  useEffect(() => {
    if (!isEmailAuthConfigured) {
      return;
    }

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) {
        return;
      }

      dashboardNavigationRef.current();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isEmailAuthConfigured]);

  const handleGoogleSignIn = () => {
    if (typeof window === "undefined") {
      return;
    }

    setBusyAction("google");
    const origin = encodeURIComponent(window.location.origin);
    window.location.assign(
      `${apiBaseUrl}/api/v1/auth/google/start?next=/dashboard&origin=${origin}`,
    );
  };

  const handleEmailAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isEmailAuthConfigured) {
      setStatus({
        tone: "error",
        message:
          "Web auth config is missing. Add the Supabase public URL and publishable key first.",
      });
      return;
    }

    setBusyAction("email");
    const supabase = createClient();

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: authRedirectTo,
        },
      });

      if (error) {
        setBusyAction(null);
        setStatus({
          tone: "error",
          message: error.message,
        });
        return;
      }

      if (data.session) {
        setStatus({
          tone: "success",
          message: "Your account is ready. You're signed in now.",
        });
        beginDashboardNavigation();
        return;
      }

      setBusyAction(null);
      setStatus({
        tone: "info",
        message:
          "Check your inbox to confirm your email, then we'll bring you straight to the dashboard.",
      });
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setBusyAction(null);
      setStatus({
        tone: "error",
        message: error.message,
      });
      return;
    }

    setStatus({
      tone: "success",
      message: "You're signed in and ready to continue.",
    });
    beginDashboardNavigation();
  };

  const handleSignOut = async () => {
    setBusyAction("signout");
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      setBusyAction(null);
      setStatus({
        tone: "error",
        message: error.message,
      });
      return;
    }

    setStatus({
      tone: "info",
      message: "You've been signed out.",
    });
    hasStartedDashboardTransitionRef.current = false;
    setBusyAction(null);
    setIsOpeningDashboard(false);
    router.replace("/auth");
  };
  const isBusy = busyAction !== null || isOpeningDashboard;

  return (
    <div className="liquid-glass relative w-full max-w-xl overflow-hidden rounded-[2rem] border border-white/15 bg-white/8 p-4 shadow-[0_32px_100px_rgba(5,12,27,0.45)] sm:p-6">
      <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />

      <div className="rounded-[1.7rem] border border-white/10 bg-slate-950/45 p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/55">
              VORMEX LMS
            </p>
            <h2
              className="mt-3 text-4xl leading-none text-white sm:text-[3rem]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {userEmail ? "Welcome back." : "Enter your classroom."}
            </h2>
          </div>
          <div className="rounded-full border border-white/10 bg-white/8 p-3 text-white/70">
            <ShieldCheck className="h-5 w-5" />
          </div>
        </div>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-white/68 sm:text-[15px]">
          {userEmail
            ? "Your LMS access is active. Open your dashboard next, or sign out to switch accounts."
            : "Sign in with Google or email to access courses, lessons, progress tracking, and your LMS dashboard."}
        </p>

        {activeNotice ? (
          <div
            className={`mt-6 rounded-3xl border px-4 py-3 text-sm leading-relaxed ${
              activeNotice.tone === "error"
                ? "border-rose-300/25 bg-rose-300/10 text-rose-100"
                : activeNotice.tone === "success"
                  ? "border-emerald-300/25 bg-emerald-300/10 text-emerald-100"
                  : "border-white/15 bg-white/8 text-white/80"
            }`}
          >
            {activeNotice.message}
          </div>
        ) : null}

        {userEmail ? (
          <div className="mt-8 space-y-5">
            <div className="rounded-[1.6rem] border border-white/10 bg-white/6 p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-full bg-emerald-400/15 p-2 text-emerald-200">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-white/45">
                    Active Account
                  </p>
                  <p className="mt-2 text-lg text-white">{userEmail}</p>
                  {authProvider ? (
                    <p className="mt-1 text-xs uppercase tracking-[0.24em] text-white/45">
                      {authProvider === "google"
                        ? "Signed in with Google"
                        : "Signed in with Email"}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                className="h-12 flex-1 rounded-full bg-white text-slate-950 transition hover:bg-white/90"
                disabled={isBusy}
                onClick={beginDashboardNavigation}
                type="button"
              >
                {isOpeningDashboard ? (
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="mr-2 h-4 w-4" />
                )}
                {isOpeningDashboard ? "Opening Dashboard" : "Open Dashboard"}
              </Button>

              <Button
                className="h-12 flex-1 rounded-full border border-white/14 bg-white/8 text-white transition hover:bg-white/14"
                disabled={isBusy}
                onClick={handleSignOut}
                type="button"
                variant="ghost"
              >
                {busyAction === "signout" ? (
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="mr-2 h-4 w-4" />
                )}
                Sign Out
              </Button>
            </div>
            {isOpeningDashboard ? (
              <p className="text-sm text-white/62">
                Taking you into the dashboard now.
              </p>
            ) : null}
          </div>
        ) : (
          <div className="mt-8">
            <div className="inline-flex rounded-full border border-white/10 bg-white/6 p-1 text-sm">
              <button
                className={`rounded-full px-4 py-2 transition ${
                  mode === "signin"
                    ? "bg-white text-slate-950"
                    : "text-white/70 hover:text-white"
                }`}
                disabled={isBusy}
                onClick={() => setMode("signin")}
                type="button"
              >
                Sign In
              </button>
              <button
                className={`rounded-full px-4 py-2 transition ${
                  mode === "signup"
                    ? "bg-white text-slate-950"
                    : "text-white/70 hover:text-white"
                }`}
                disabled={isBusy}
                onClick={() => setMode("signup")}
                type="button"
              >
                Create Account
              </button>
            </div>

            <div className="mt-6">
              <Button
                className="h-12 w-full rounded-full border border-white/14 bg-white text-slate-950 transition hover:bg-white/90"
                disabled={isBusy}
                onClick={handleGoogleSignIn}
                type="button"
              >
                {busyAction === "google" ? (
                  <LoaderCircle className="mr-3 h-4 w-4 animate-spin" />
                ) : (
                  <span className="mr-3">
                    <GoogleMark />
                  </span>
                )}
                Continue with Google
              </Button>
            </div>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs uppercase tracking-[0.28em] text-white/38">
                Or With Email
              </span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <form className="space-y-4" onSubmit={handleEmailAuth}>
              <label className="block">
                <span className="mb-2 block text-xs uppercase tracking-[0.28em] text-white/45">
                  Email
                </span>
                <div className="flex h-12 items-center gap-3 rounded-full border border-white/12 bg-white/6 px-4 text-white">
                  <Mail className="h-4 w-4 text-white/45" />
                  <input
                    autoComplete="email"
                    className="w-full bg-transparent text-sm outline-none placeholder:text-white/30"
                    disabled={isBusy}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="student@vormex.com"
                    required
                    type="email"
                    value={email}
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-xs uppercase tracking-[0.28em] text-white/45">
                  Password
                </span>
                <div className="flex h-12 items-center gap-3 rounded-full border border-white/12 bg-white/6 px-4 text-white">
                  <ShieldCheck className="h-4 w-4 text-white/45" />
                  <input
                    autoComplete={
                      mode === "signin" ? "current-password" : "new-password"
                    }
                    className="w-full bg-transparent text-sm outline-none placeholder:text-white/30"
                    disabled={isBusy}
                    minLength={8}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Choose a secure password"
                    required
                    type="password"
                    value={password}
                  />
                </div>
              </label>

              <p className="px-1 text-xs leading-relaxed text-white/42">
                {PASSWORD_HINT}
              </p>

              <Button
                className="h-12 w-full rounded-full bg-white text-slate-950 transition hover:bg-white/90"
                disabled={isBusy}
                type="submit"
              >
                {busyAction === "email" ? (
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="mr-2 h-4 w-4" />
                )}
                {mode === "signin" ? "Sign In to LMS" : "Create LMS Account"}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
