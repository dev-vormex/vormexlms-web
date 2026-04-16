import { NextRequest, NextResponse } from "next/server";

import {
  acquireCodeVXExecutionSlot,
  getCodeVXCapacityConfig,
  getCodeVXClientIp,
} from "@/lib/codevx-capacity";
import { runCode, type RunnableLanguage } from "@/lib/codevx-runner";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const runnableLanguages = new Set<RunnableLanguage>([
  "c",
  "cpp",
  "csharp",
  "go",
  "java",
  "php",
  "python",
  "rust",
  "sql",
  "typescript",
]);

function isRunnableLanguage(value: unknown): value is RunnableLanguage {
  return typeof value === "string" && runnableLanguages.has(value as RunnableLanguage);
}

function createJsonResponse(
  payload: Record<string, unknown>,
  init: {
    headers?: HeadersInit;
    status?: number;
  } = {},
) {
  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store",
      ...init.headers,
    },
    status: init.status,
  });
}

async function getAuthenticatedCodeVXUser() {
  if (!hasSupabaseEnv()) {
    return {
      errorResponse: createJsonResponse(
        { error: "CodeVX authentication is not configured." },
        { status: 503 },
      ),
      user: null,
    };
  }

  const supabase = await createClient();
  const [
    {
      data: { user },
    },
    {
      data: { session },
    },
  ] = await Promise.all([supabase.auth.getUser(), supabase.auth.getSession()]);

  if (!user || !session?.access_token) {
    return {
      errorResponse: createJsonResponse(
        { error: "Sign in again to run code in CodeVX." },
        { status: 401 },
      ),
      user: null,
    };
  }

  return {
    errorResponse: null,
    user,
  };
}

export async function POST(request: NextRequest) {
  const { errorResponse, user } = await getAuthenticatedCodeVXUser();

  if (errorResponse || !user) {
    return errorResponse;
  }

  let payload: unknown;
  const capacityConfig = getCodeVXCapacityConfig();

  try {
    payload = await request.json();
  } catch {
    return createJsonResponse(
      { error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  if (!payload || typeof payload !== "object") {
    return createJsonResponse(
      { error: "Request body is required." },
      { status: 400 },
    );
  }

  const body = payload as Record<string, unknown>;
  const code = typeof body.code === "string" ? body.code : "";
  const stdin = typeof body.stdin === "string" ? body.stdin : "";

  if (!isRunnableLanguage(body.language)) {
    return createJsonResponse(
      { error: "Unsupported language." },
      { status: 400 },
    );
  }

  if (!code.trim()) {
    return createJsonResponse(
      { error: "Code cannot be empty." },
      { status: 400 },
    );
  }

  if (Buffer.byteLength(code, "utf8") > capacityConfig.maxCodeBytes) {
    return createJsonResponse(
      {
        error: `Code is too large. Keep the source under ${capacityConfig.maxCodeBytes.toLocaleString()} bytes.`,
      },
      { status: 413 },
    );
  }

  if (Buffer.byteLength(stdin, "utf8") > capacityConfig.maxStdinBytes) {
    return createJsonResponse(
      {
        error: `Input is too large. Keep stdin under ${capacityConfig.maxStdinBytes.toLocaleString()} bytes.`,
      },
      { status: 413 },
    );
  }

  const admission = await acquireCodeVXExecutionSlot({
    ipAddress: getCodeVXClientIp(request.headers),
    userId: user.id,
  });

  if (!admission.ok) {
    return createJsonResponse(
      { error: admission.error },
      {
        headers: admission.retryAfterSeconds
          ? {
              "Retry-After": String(admission.retryAfterSeconds),
            }
          : undefined,
        status: admission.status,
      },
    );
  }

  try {
    const result = await runCode({
      code,
      language: body.language,
      stdin,
    });

    return createJsonResponse(result);
  } catch (error) {
    console.error("CodeVX execution failed", {
      error,
      language: body.language,
      userId: user.id,
    });

    return createJsonResponse(
      { error: "Unable to run code right now." },
      { status: 500 },
    );
  } finally {
    admission.lease.release();
  }
}
