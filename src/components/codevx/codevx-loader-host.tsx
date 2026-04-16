"use client";

import { useEffect, useState } from "react";

import { CodeVXLoadingScreen } from "@/components/codevx/codevx-loading-screen";
import {
  CODEVX_LOADER_FINISH_EVENT,
  CODEVX_LOADER_START_EVENT,
  finishCodeVXLoader,
  hasSeenCodeVXLoader,
  isCodeVXLoaderActive,
} from "@/lib/codevx-loader-session";

export function CodeVXLoaderHost() {
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    return isCodeVXLoaderActive() && !hasSeenCodeVXLoader();
  });

  useEffect(() => {
    const syncVisibility = () => {
      setIsVisible(isCodeVXLoaderActive() && !hasSeenCodeVXLoader());
    };

    syncVisibility();
    window.addEventListener(CODEVX_LOADER_START_EVENT, syncVisibility);
    window.addEventListener(CODEVX_LOADER_FINISH_EVENT, syncVisibility);

    return () => {
      window.removeEventListener(CODEVX_LOADER_START_EVENT, syncVisibility);
      window.removeEventListener(CODEVX_LOADER_FINISH_EVENT, syncVisibility);
    };
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <CodeVXLoadingScreen
      loop={false}
      onAnimationComplete={finishCodeVXLoader}
    />
  );
}
