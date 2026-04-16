"use client";

import { useEffect, useState } from "react";

import { CodeVXLoadingScreen } from "@/components/codevx/codevx-loading-screen";
import { CodeVXWorkspace } from "@/components/codevx/codevx-workspace";
import {
  CODEVX_LOADER_FINISH_EVENT,
  CODEVX_LOADER_START_EVENT,
  finishCodeVXLoader,
  hasSeenCodeVXLoader,
  isCodeVXLoaderActive,
} from "@/lib/codevx-loader-session";

type CodeVXWorkspaceEntryProps = {
  userEmail: string | null;
};

export function CodeVXWorkspaceEntry({
  userEmail,
}: CodeVXWorkspaceEntryProps) {
  const [entryState, setEntryState] = useState<
    "loading-locally" | "waiting-for-global-loader" | "ready"
  >(() => {
    if (typeof window === "undefined") {
      return "loading-locally";
    }

    if (hasSeenCodeVXLoader()) {
      return "ready";
    }

    if (isCodeVXLoaderActive()) {
      return "waiting-for-global-loader";
    }

    return "loading-locally";
  });

  useEffect(() => {
    const syncEntryState = () => {
      if (hasSeenCodeVXLoader()) {
        setEntryState("ready");
        return;
      }

      if (isCodeVXLoaderActive()) {
        setEntryState("waiting-for-global-loader");
        return;
      }

      setEntryState("loading-locally");
    };

    syncEntryState();
    window.addEventListener(CODEVX_LOADER_START_EVENT, syncEntryState);
    window.addEventListener(CODEVX_LOADER_FINISH_EVENT, syncEntryState);

    return () => {
      window.removeEventListener(CODEVX_LOADER_START_EVENT, syncEntryState);
      window.removeEventListener(CODEVX_LOADER_FINISH_EVENT, syncEntryState);
    };
  }, []);

  if (entryState === "loading-locally") {
    return (
      <CodeVXLoadingScreen
        loop={false}
        onAnimationComplete={() => {
          finishCodeVXLoader();
          setEntryState("ready");
        }}
      />
    );
  }

  if (entryState === "waiting-for-global-loader") {
    return null;
  }

  return <CodeVXWorkspace userEmail={userEmail} />;
}
