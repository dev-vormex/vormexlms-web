"use client";

import { CodeVXLoadingAnimation } from "@/components/codevx/codevx-loading-animation";
import { cn } from "@/lib/utils";

type CodeVXLoadingScreenProps = {
  className?: string;
  loop?: boolean;
  onAnimationComplete?: () => void;
};

export function CodeVXLoadingScreen({
  className,
  loop = true,
  onAnimationComplete,
}: CodeVXLoadingScreenProps) {
  return (
    <main
      className={cn(
        "app-theme fixed inset-0 z-[120] flex min-h-[100svh] items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(186,230,253,0.88),_transparent_52%),linear-gradient(180deg,_#f8fbff_0%,_#eff6ff_45%,_#e0f2fe_100%)] px-4 py-6 text-slate-900 sm:px-6 sm:py-8",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(125,211,252,0.12)_1px,transparent_1px),linear-gradient(180deg,rgba(125,211,252,0.12)_1px,transparent_1px)] bg-[size:36px_36px] opacity-40" />

      <div className="pointer-events-none absolute left-[-5rem] top-10 h-48 w-48 rounded-full bg-cyan-300/20 blur-3xl sm:h-72 sm:w-72" />
      <div className="pointer-events-none absolute bottom-0 right-[-6rem] h-56 w-56 rounded-full bg-sky-200/30 blur-3xl sm:h-80 sm:w-80" />

      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center">
        <div
          className="relative w-full shrink-0"
          style={{
            height: "min(560px, calc(100svh - 8rem), calc(100vw - 2rem))",
            width: "min(560px, calc(100svh - 8rem), calc(100vw - 2rem))",
          }}
        >
          <CodeVXLoadingAnimation
            className="h-full w-full"
            loop={loop}
            onComplete={onAnimationComplete}
          />
        </div>

        <div className="mt-2 text-center">
          <p className="text-[11px] uppercase tracking-[0.34em] text-slate-500">
            CodeVX Launch
          </p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 sm:text-[15px]">
            Checking your session and preparing the workspace.
          </p>
        </div>
      </div>
    </main>
  );
}
