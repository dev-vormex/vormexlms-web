type CodeVXExecutionIdentity = {
  ipAddress: string | null;
  userId: string;
};

type CodeVXExecutionLease = {
  release: () => void;
};

type CodeVXAdmissionResult =
  | {
      lease: CodeVXExecutionLease;
      ok: true;
    }
  | {
      error: string;
      ok: false;
      retryAfterSeconds?: number;
      status: 429 | 503;
    };

type QueueEntry = {
  enqueuedAt: number;
  queuePosition: number;
  resolve: (result: CodeVXAdmissionResult) => void;
  settled: boolean;
  timeout: ReturnType<typeof setTimeout>;
  userId: string;
};

type RateLimitState = {
  remaining: number;
  retryAfterMs: number;
};

type CodeVXCapacityConfig = {
  maxCodeBytes: number;
  maxConcurrentRunsPerUser: number;
  maxGlobalConcurrentRuns: number;
  maxQueuedRuns: number;
  maxQueueWaitMs: number;
  maxRunsPerMinutePerIp: number;
  maxRunsPerMinutePerUser: number;
  maxStdinBytes: number;
  rateLimitWindowMs: number;
};

const rateLimitEntries = new Map<string, number[]>();
const activeRunsByUser = new Map<string, number>();
const queuedRuns: QueueEntry[] = [];

let activeRuns = 0;

function parsePositiveInteger(value: string | undefined, fallback: number) {
  if (!value) {
    return fallback;
  }

  const parsedValue = Number.parseInt(value, 10);

  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    return fallback;
  }

  return parsedValue;
}

const capacityConfig: CodeVXCapacityConfig = {
  maxCodeBytes: parsePositiveInteger(process.env.CODEVX_MAX_CODE_BYTES, 64_000),
  maxConcurrentRunsPerUser: parsePositiveInteger(
    process.env.CODEVX_MAX_CONCURRENT_RUNS_PER_USER,
    2,
  ),
  maxGlobalConcurrentRuns: parsePositiveInteger(
    process.env.CODEVX_MAX_GLOBAL_CONCURRENT_RUNS,
    6,
  ),
  maxQueuedRuns: parsePositiveInteger(process.env.CODEVX_MAX_QUEUED_RUNS, 60),
  maxQueueWaitMs: parsePositiveInteger(process.env.CODEVX_MAX_QUEUE_WAIT_MS, 3_000),
  maxRunsPerMinutePerIp: parsePositiveInteger(
    process.env.CODEVX_MAX_RUNS_PER_MINUTE_PER_IP,
    180,
  ),
  maxRunsPerMinutePerUser: parsePositiveInteger(
    process.env.CODEVX_MAX_RUNS_PER_MINUTE_PER_USER,
    45,
  ),
  maxStdinBytes: parsePositiveInteger(process.env.CODEVX_MAX_STDIN_BYTES, 16_000),
  rateLimitWindowMs: 60_000,
};

function getRateLimitState(key: string, limit: number, now: number): RateLimitState {
  const cutoff = now - capacityConfig.rateLimitWindowMs;
  const existingEntries = rateLimitEntries.get(key) ?? [];
  const activeEntries = existingEntries.filter((timestamp) => timestamp > cutoff);

  if (activeEntries.length === 0) {
    rateLimitEntries.delete(key);
  } else {
    rateLimitEntries.set(key, activeEntries);
  }

  if (activeEntries.length >= limit) {
    const oldestEntry = activeEntries[0];

    return {
      remaining: 0,
      retryAfterMs: Math.max(oldestEntry + capacityConfig.rateLimitWindowMs - now, 1),
    };
  }

  return {
    remaining: limit - activeEntries.length,
    retryAfterMs: 0,
  };
}

function recordRateLimitHit(key: string, now: number) {
  const entries = rateLimitEntries.get(key) ?? [];
  entries.push(now);
  rateLimitEntries.set(key, entries);
}

function getUserActiveRunCount(userId: string) {
  return activeRunsByUser.get(userId) ?? 0;
}

function incrementUserActiveRuns(userId: string) {
  activeRunsByUser.set(userId, getUserActiveRunCount(userId) + 1);
}

function decrementUserActiveRuns(userId: string) {
  const nextCount = getUserActiveRunCount(userId) - 1;

  if (nextCount <= 0) {
    activeRunsByUser.delete(userId);
    return;
  }

  activeRunsByUser.set(userId, nextCount);
}

function hasAvailableExecutionCapacity(userId: string) {
  if (activeRuns >= capacityConfig.maxGlobalConcurrentRuns) {
    return false;
  }

  return getUserActiveRunCount(userId) < capacityConfig.maxConcurrentRunsPerUser;
}

function createExecutionLease(userId: string): CodeVXExecutionLease {
  activeRuns += 1;
  incrementUserActiveRuns(userId);

  let released = false;

  return {
    release() {
      if (released) {
        return;
      }

      released = true;
      activeRuns = Math.max(activeRuns - 1, 0);
      decrementUserActiveRuns(userId);
      drainQueuedRuns();
    },
  };
}

function removeQueuedEntry(entry: QueueEntry) {
  const index = queuedRuns.indexOf(entry);

  if (index >= 0) {
    queuedRuns.splice(index, 1);
  }
}

function drainQueuedRuns() {
  while (activeRuns < capacityConfig.maxGlobalConcurrentRuns) {
    const runnableIndex = queuedRuns.findIndex((entry) =>
      getUserActiveRunCount(entry.userId) < capacityConfig.maxConcurrentRunsPerUser,
    );

    if (runnableIndex === -1) {
      return;
    }

    const [entry] = queuedRuns.splice(runnableIndex, 1);
    clearTimeout(entry.timeout);

    if (entry.settled) {
      continue;
    }

    entry.settled = true;
    entry.resolve({
      lease: createExecutionLease(entry.userId),
      ok: true,
    });
  }
}

function buildRateLimitError(retryAfterMs: number): CodeVXAdmissionResult {
  return {
    error: "Too many CodeVX runs were requested in a short time. Please wait a moment and try again.",
    ok: false,
    retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    status: 429,
  };
}

export function getCodeVXCapacityConfig() {
  return capacityConfig;
}

export function getCodeVXClientIp(headers: Headers) {
  const forwardedFor = headers.get("x-forwarded-for");

  if (forwardedFor) {
    const [firstIp] = forwardedFor
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    if (firstIp) {
      return firstIp;
    }
  }

  return headers.get("x-real-ip");
}

export async function acquireCodeVXExecutionSlot(
  identity: CodeVXExecutionIdentity,
): Promise<CodeVXAdmissionResult> {
  const now = Date.now();
  const userRateLimitKey = `user:${identity.userId}`;
  const userRateLimitState = getRateLimitState(
    userRateLimitKey,
    capacityConfig.maxRunsPerMinutePerUser,
    now,
  );

  if (userRateLimitState.remaining === 0) {
    return buildRateLimitError(userRateLimitState.retryAfterMs);
  }

  if (identity.ipAddress) {
    const ipRateLimitState = getRateLimitState(
      `ip:${identity.ipAddress}`,
      capacityConfig.maxRunsPerMinutePerIp,
      now,
    );

    if (ipRateLimitState.remaining === 0) {
      return buildRateLimitError(ipRateLimitState.retryAfterMs);
    }
  }

  recordRateLimitHit(userRateLimitKey, now);

  if (identity.ipAddress) {
    recordRateLimitHit(`ip:${identity.ipAddress}`, now);
  }

  if (getUserActiveRunCount(identity.userId) >= capacityConfig.maxConcurrentRunsPerUser) {
    return {
      error: "Too many CodeVX runs are already in progress for this account. Wait for one to finish and try again.",
      ok: false,
      retryAfterSeconds: 2,
      status: 429,
    };
  }

  if (queuedRuns.length === 0 && hasAvailableExecutionCapacity(identity.userId)) {
    return {
      lease: createExecutionLease(identity.userId),
      ok: true,
    };
  }

  if (queuedRuns.length >= capacityConfig.maxQueuedRuns) {
    return {
      error: "CodeVX is busy right now. Please try running the code again in a few seconds.",
      ok: false,
      retryAfterSeconds: 3,
      status: 503,
    };
  }

  return new Promise<CodeVXAdmissionResult>((resolve) => {
    const queueEntry: QueueEntry = {
      enqueuedAt: now,
      queuePosition: queuedRuns.length + 1,
      resolve,
      settled: false,
      timeout: setTimeout(() => {
        removeQueuedEntry(queueEntry);

        if (queueEntry.settled) {
          return;
        }

        queueEntry.settled = true;
        resolve({
          error: "CodeVX is busy right now. Try again in a few seconds.",
          ok: false,
          retryAfterSeconds: 3,
          status: 503,
        });
      }, capacityConfig.maxQueueWaitMs),
      userId: identity.userId,
    };

    queuedRuns.push(queueEntry);
    drainQueuedRuns();
  });
}
