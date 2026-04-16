"use client";

import {
  DotLottieReact,
  setWasmUrl,
  type DotLottie,
} from "@lottiefiles/dotlottie-react";
import { useCallback, useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  setWasmUrl("/dotlottie-player.wasm");
}

type CodeVXLoadingAnimationProps = {
  className?: string;
  loop?: boolean;
  onComplete?: () => void;
};

export function CodeVXLoadingAnimation({
  className,
  loop = true,
  onComplete,
}: CodeVXLoadingAnimationProps) {
  const animationRef = useRef<DotLottie | null>(null);
  const completeHandlerRef = useRef<(() => void) | null>(null);

  const handleAnimationRef = useCallback(
    (nextAnimation: DotLottie | null) => {
      if (animationRef.current && completeHandlerRef.current) {
        animationRef.current.removeEventListener(
          "complete",
          completeHandlerRef.current,
        );
      }

      animationRef.current = nextAnimation;

      if (!nextAnimation || !onComplete) {
        completeHandlerRef.current = null;
        return;
      }

      const handleComplete = () => {
        onComplete();
      };

      completeHandlerRef.current = handleComplete;
      nextAnimation.addEventListener("complete", handleComplete);
    },
    [onComplete],
  );

  useEffect(() => {
    return () => {
      if (animationRef.current && completeHandlerRef.current) {
        animationRef.current.removeEventListener(
          "complete",
          completeHandlerRef.current,
        );
      }
    };
  }, []);

  return (
    <DotLottieReact
      autoplay
      className={cn(className)}
      dotLottieRefCallback={handleAnimationRef}
      loop={loop}
      renderConfig={{
        autoResize: true,
        devicePixelRatio: 1,
      }}
      src="/codevx-loader.lottie"
    />
  );
}
