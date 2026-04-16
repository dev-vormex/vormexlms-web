import "server-only";

import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";

import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export async function requireAuthenticatedSession(nextPath: string) {
  if (!hasSupabaseEnv()) {
    redirect("/auth?error=missing-config");
  }

  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;

  if (!user || !session?.access_token) {
    redirect(`/auth?next=${encodeURIComponent(nextPath)}`);
  }

  return {
    supabase,
    user,
    session,
    authProvider: getAuthProvider(user),
  };
}

export function getAuthProvider(user: User) {
  const providers = Array.isArray(user.app_metadata?.providers)
    ? user.app_metadata.providers
    : [];
  const primaryProvider = user.app_metadata?.provider;

  if (primaryProvider === "google" || providers.includes("google")) {
    return "Google";
  }

  return "Email";
}
