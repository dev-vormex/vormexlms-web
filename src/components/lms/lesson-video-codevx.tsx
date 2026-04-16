"use client";

import { Code2, GripVertical, MoreVertical } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { CodeVXWorkspace } from "@/components/codevx/codevx-workspace";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LessonVideoCodeVXProps = {
  title: string;
  userEmail: string | null;
  videoUrl: string;
};

type SplitDirection = "horizontal" | "vertical";

export function LessonVideoCodeVX({
  title,
  userEmail,
  videoUrl,
}: LessonVideoCodeVXProps) {
  const fullscreenShellRef = useRef<HTMLDivElement>(null);
  const splitLayoutRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [hasOpenedCodeVX, setHasOpenedCodeVX] = useState(false);
  const [isCodeVXOpen, setIsCodeVXOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [splitDirection, setSplitDirection] = useState<SplitDirection>("horizontal");
  const [codePaneRatio, setCodePaneRatio] = useState(46);

  const requestFullscreenForElement = useCallback(async (element: HTMLElement | null) => {
    if (!element) {
      return;
    }

    await element.requestFullscreen();
  }, []);

  useEffect(() => {
    function syncFullscreenState() {
      const fullscreenElement = document.fullscreenElement;
      const shell = fullscreenShellRef.current;
      const isShellFullscreen = fullscreenElement === shell;

      setIsFullscreen(isShellFullscreen);
    }

    syncFullscreenState();
    document.addEventListener("fullscreenchange", syncFullscreenState);

    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreenState);
    };
  }, []);

  useEffect(() => {
    if (isFullscreen) {
      return;
    }

    setIsMenuOpen(false);
    setIsResizing(false);
  }, [isFullscreen]);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      const menu = menuRef.current;

      if (menu?.contains(event.target as Node)) {
        return;
      }

      setIsMenuOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    const layout = splitLayoutRef.current;

    if (!layout || typeof ResizeObserver === "undefined") {
      return;
    }

    const syncSplitDirection = () => {
      setSplitDirection(layout.clientWidth >= 1180 ? "horizontal" : "vertical");
    };

    syncSplitDirection();

    const observer = new ResizeObserver(() => {
      syncSplitDirection();
    });

    observer.observe(layout);

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!isResizing) {
      return;
    }

    const nextCursor = splitDirection === "horizontal" ? "col-resize" : "row-resize";

    function stopResizing() {
      setIsResizing(false);
    }

    document.body.style.cursor = nextCursor;
    document.body.style.userSelect = "none";
    window.addEventListener("blur", stopResizing);
    window.addEventListener("pointerup", stopResizing);
    window.addEventListener("pointercancel", stopResizing);

    return () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("blur", stopResizing);
      window.removeEventListener("pointerup", stopResizing);
      window.removeEventListener("pointercancel", stopResizing);
    };
  }, [isResizing, splitDirection]);

  function toggleCodeVX() {
    const nextState = !isCodeVXOpen;

    setIsCodeVXOpen(nextState);

    if (nextState) {
      setHasOpenedCodeVX(true);
    }

    setIsMenuOpen(false);
  }

  async function toggleFullscreen() {
    const shell = fullscreenShellRef.current;

    if (!shell) {
      return;
    }

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsMenuOpen(false);
        return;
      }

      await requestFullscreenForElement(shell);
      setIsMenuOpen(false);
    } catch {
      setIsFullscreen(document.fullscreenElement === shell);
    }
  }

  function updateCodePaneRatio(clientX: number, clientY: number) {
    const layout = splitLayoutRef.current;

    if (!layout) {
      return;
    }

    const bounds = layout.getBoundingClientRect();
    const handleSize = 14;

    if (splitDirection === "horizontal") {
      const minVideoWidth = 420;
      const minCodeWidth = 520;
      const nextVideoWidth = Math.min(
        Math.max(clientX - bounds.left, minVideoWidth),
        bounds.width - minCodeWidth - handleSize,
      );
      const nextCodeWidth = bounds.width - nextVideoWidth - handleSize;

      setCodePaneRatio((nextCodeWidth / bounds.width) * 100);
      return;
    }

    const minVideoHeight = 260;
    const minCodeHeight = 320;
    const nextVideoHeight = Math.min(
      Math.max(clientY - bounds.top, minVideoHeight),
      bounds.height - minCodeHeight - handleSize,
    );
    const nextCodeHeight = bounds.height - nextVideoHeight - handleSize;

    setCodePaneRatio((nextCodeHeight / bounds.height) * 100);
  }

  function handleResizeStart(event: ReactPointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    updateCodePaneRatio(event.clientX, event.clientY);
    setIsResizing(true);
  }

  const showFullscreenSplit = isFullscreen && isCodeVXOpen;
  const showCodeVXPanel = hasOpenedCodeVX;

  return (
    <div className="grid gap-4 lg:gap-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-sky-700">
            Lesson Video
          </p>
          <h2 className="mt-2 text-[1.7rem] font-semibold leading-tight tracking-[-0.03em] text-slate-950 sm:text-[2rem]">
            {title}
          </h2>
        </div>

        <Button
          aria-label={isCodeVXOpen ? "Close CodeVX workspace" : "Open CodeVX workspace"}
          aria-pressed={isCodeVXOpen}
          className={cn(
            "h-11 rounded-full border px-5 text-sm shadow-none",
            isCodeVXOpen
              ? "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100",
          )}
          onClick={toggleCodeVX}
          type="button"
          variant="ghost"
        >
          <Code2 className="mr-2 h-4 w-4" />
          CodeVX
        </Button>
      </div>

      <div
        className={cn(
          isFullscreen &&
            (showFullscreenSplit
              ? "h-full min-h-0 bg-slate-950 p-3 sm:p-5"
              : "h-full min-h-0 bg-black"),
        )}
        ref={fullscreenShellRef}
      >
        <div
          className={cn(
            "relative min-h-0",
            showFullscreenSplit
              ? "grid h-full gap-0"
              : isFullscreen
                ? "h-full"
                : "space-y-4",
          )}
          ref={splitLayoutRef}
          style={
            showFullscreenSplit
              ? splitDirection === "horizontal"
                ? {
                    gridTemplateColumns: `${100 - codePaneRatio}fr 14px ${codePaneRatio}fr`,
                  }
                : {
                    gridTemplateRows: `${100 - codePaneRatio}fr 14px ${codePaneRatio}fr`,
                  }
              : undefined
          }
        >
          <div
            className={cn(
              "relative min-w-0 overflow-hidden bg-slate-950 ring-1 ring-slate-950/5",
              isFullscreen
                ? showFullscreenSplit
                  ? "h-full min-h-0 rounded-[1.7rem] border border-slate-800 shadow-none"
                  : "h-full min-h-0 rounded-none border-0 shadow-none ring-0"
                : "rounded-[1.85rem] shadow-[0_32px_80px_rgba(15,23,42,0.18)]",
            )}
          >
            <div
              className="absolute right-4 top-4 z-10"
              ref={menuRef}
            >
              {isMenuOpen ? (
                <div className="absolute right-0 top-14 min-w-[220px] rounded-2xl border border-slate-800 bg-slate-950/95 p-2 text-slate-50 shadow-[0_24px_80px_rgba(15,23,42,0.45)] backdrop-blur">
                  <button
                    className="flex w-full items-center rounded-xl px-3 py-2.5 text-left text-sm text-slate-50 transition hover:bg-slate-800"
                    onClick={() => {
                      void toggleFullscreen();
                    }}
                    type="button"
                  >
                    {isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                  </button>
                  {isFullscreen ? (
                    <button
                      className="mt-1 flex w-full items-center rounded-xl px-3 py-2.5 text-left text-sm text-slate-50 transition hover:bg-slate-800"
                      onClick={toggleCodeVX}
                      type="button"
                    >
                      <Code2 className="mr-2 h-4 w-4" />
                      {isCodeVXOpen ? "Close CodeVX" : "Open CodeVX"}
                    </button>
                  ) : null}
                </div>
              ) : null}

              <button
                aria-expanded={isMenuOpen}
                aria-haspopup="menu"
                aria-label="Open lesson video menu"
                className={cn(
                  "inline-flex h-11 w-11 items-center justify-center rounded-full border text-slate-50 shadow-[0_18px_40px_rgba(15,23,42,0.24)] backdrop-blur transition",
                  isFullscreen
                    ? "border-slate-300/30 bg-slate-950/75 hover:bg-slate-900/85"
                    : "border-slate-300/70 bg-slate-950/65 hover:bg-slate-900/80",
                )}
                onClick={() => setIsMenuOpen((current) => !current)}
                type="button"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
            </div>

            <video
              className={cn(
                "lesson-video-player h-full w-full bg-black",
                isFullscreen
                  ? "min-h-0 object-contain"
                  : "aspect-video object-cover sm:aspect-[16/8.9] xl:aspect-[16/8.4]",
              )}
              controls
              controlsList="nodownload nofullscreen"
              disablePictureInPicture
              onDoubleClick={() => {
                void toggleFullscreen();
              }}
              poster="/window.svg"
              src={videoUrl}
            />
          </div>

          {showFullscreenSplit ? (
            <div className="flex min-h-0 items-center justify-center">
              <button
                aria-label={
                  splitDirection === "horizontal"
                    ? "Resize CodeVX width"
                    : "Resize CodeVX height"
                }
                className={cn(
                  "group flex touch-none items-center justify-center",
                  splitDirection === "horizontal"
                    ? "h-full w-[14px] cursor-col-resize"
                    : "h-[14px] w-full cursor-row-resize",
                  isResizing && "bg-slate-800/60",
                )}
                onPointerDown={handleResizeStart}
                type="button"
              >
                <span
                  className={cn(
                    "flex items-center justify-center rounded-full bg-slate-800 text-slate-300 transition group-hover:bg-slate-700",
                    splitDirection === "horizontal" ? "h-24 w-2" : "h-2 w-24",
                  )}
                >
                  <GripVertical
                    className={cn(
                      "h-4 w-4",
                      splitDirection === "vertical" && "rotate-90",
                    )}
                  />
                </span>
              </button>
            </div>
          ) : null}

          <div
            className={cn(
              "min-h-0 overflow-hidden rounded-[1.6rem] transition-[height,opacity] duration-200",
              showCodeVXPanel ? "" : "hidden",
              isCodeVXOpen ? "opacity-100" : "pointer-events-none hidden opacity-0",
              isFullscreen
                ? "border border-slate-800 bg-slate-950 shadow-none"
                : "h-[720px] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.05)] lg:h-[780px]",
            )}
          >
            {showCodeVXPanel ? (
              <CodeVXWorkspace
                className="h-full"
                initialLanguage="python"
                mode="embedded"
                userEmail={userEmail}
              />
            ) : null}
          </div>

          {showFullscreenSplit && isResizing ? (
            <div
              className={cn(
                "absolute inset-0 z-20 touch-none",
                splitDirection === "horizontal" ? "cursor-col-resize" : "cursor-row-resize",
              )}
              onPointerCancel={() => setIsResizing(false)}
              onPointerMove={(event) =>
                updateCodePaneRatio(event.clientX, event.clientY)
              }
              onPointerUp={() => setIsResizing(false)}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
