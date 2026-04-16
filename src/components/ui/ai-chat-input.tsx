"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Globe, Lightbulb, Mic, Paperclip, Send } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

const PLACEHOLDERS = [
  "Ask Vormex-AI to summarize this lesson",
  "Generate 10 quiz questions from Module 3",
  "Create assignment feedback for this submission",
  "Build a weekly study plan for this course",
  "Explain this topic in simple LMS-friendly steps",
  "Turn these lecture notes into flashcards",
];

type AIChatInputProps = {
  className?: string;
  fullHeight?: boolean;
  shellVariant?: "card" | "plain";
  verticalAlign?: "center" | "end";
  onSubmit?: (
    value: string,
    options: { deepSearch: boolean; think: boolean },
  ) => void;
};

const placeholderContainerVariants = {
  initial: {},
  animate: { transition: { staggerChildren: 0.025 } },
  exit: { transition: { staggerChildren: 0.015, staggerDirection: -1 } },
};

const letterVariants = {
  initial: {
    opacity: 0,
    filter: "blur(12px)",
    y: 10,
  },
  animate: {
    opacity: 1,
    filter: "blur(0px)",
    y: 0,
    transition: {
      opacity: { duration: 0.25 },
      filter: { duration: 0.4 },
      y: { type: "spring" as const, stiffness: 80, damping: 20 },
    },
  },
  exit: {
    opacity: 0,
    filter: "blur(12px)",
    y: -10,
    transition: {
      opacity: { duration: 0.2 },
      filter: { duration: 0.3 },
      y: { type: "spring" as const, stiffness: 80, damping: 20 },
    },
  },
};

function AIChatInput({
  className,
  fullHeight = true,
  shellVariant = "card",
  verticalAlign = "center",
  onSubmit,
}: AIChatInputProps) {
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [showPlaceholder, setShowPlaceholder] = useState(true);
  const [isActive, setIsActive] = useState(false);
  const [thinkActive, setThinkActive] = useState(false);
  const [deepSearchActive, setDeepSearchActive] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isActive || inputValue) {
      return;
    }

    const interval = window.setInterval(() => {
      setShowPlaceholder(false);

      window.setTimeout(() => {
        setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDERS.length);
        setShowPlaceholder(true);
      }, 400);
    }, 3000);

    return () => window.clearInterval(interval);
  }, [inputValue, isActive]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node) &&
        !inputValue
      ) {
        setIsActive(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [inputValue]);

  const handleActivate = () => setIsActive(true);

  const handleSubmit = () => {
    const trimmedValue = inputValue.trim();

    if (!trimmedValue) {
      return;
    }

    onSubmit?.(trimmedValue, {
      think: thinkActive,
      deepSearch: deepSearchActive,
    });
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") {
      return;
    }

    event.preventDefault();
    handleSubmit();
  };

  const hasInput = inputValue.trim().length > 0;
  const isPlainShell = shellVariant === "plain";

  const containerVariants = {
    collapsed: {
      height: 68,
      boxShadow: isPlainShell
        ? "0 0 0 0 rgba(0,0,0,0)"
        : "0 2px 8px 0 rgba(0,0,0,0.08)",
      transition: { type: "spring" as const, stiffness: 120, damping: 18 },
    },
    expanded: {
      height: 128,
      boxShadow: isPlainShell
        ? "0 0 0 0 rgba(0,0,0,0)"
        : "0 8px 32px 0 rgba(0,0,0,0.16)",
      transition: { type: "spring" as const, stiffness: 120, damping: 18 },
    },
  };

  return (
    <div
      className={cn(
        "flex w-full justify-center text-black",
        verticalAlign === "end" ? "items-end" : "items-center",
        fullHeight ? "min-h-screen" : "min-h-[420px]",
        className,
      )}
    >
      <motion.div
        ref={wrapperRef}
        animate={isActive || inputValue ? "expanded" : "collapsed"}
        className={cn("w-full", isPlainShell ? "max-w-4xl" : "max-w-3xl")}
        initial="collapsed"
        onClick={handleActivate}
        style={{
          overflow: isPlainShell ? "visible" : "hidden",
          borderRadius: isPlainShell ? 0 : 32,
          background: isPlainShell ? "transparent" : "#fff",
        }}
        variants={containerVariants}
      >
        <div className="flex h-full w-full flex-col items-stretch">
          <div
            className={cn(
              "flex w-full items-center gap-2 p-3",
              isPlainShell
                ? "rounded-[2rem] border border-slate-200 bg-background px-4 py-4 shadow-none sm:px-5"
                : "max-w-3xl rounded-full bg-white",
            )}
          >
            <button
              className={cn(
                "rounded-full p-3 transition",
                isPlainShell
                  ? "text-slate-500 hover:bg-sky-50 hover:text-sky-700"
                  : "hover:bg-gray-100",
              )}
              tabIndex={-1}
              title="Attach course material"
              type="button"
            >
              <Paperclip size={20} />
            </button>

            <div className="relative flex-1">
              <input
                className="w-full flex-1 rounded-md border-0 bg-transparent py-2 text-base font-normal outline-0"
                onChange={(event) => setInputValue(event.target.value)}
                onFocus={handleActivate}
                onKeyDown={handleInputKeyDown}
                style={{ position: "relative", zIndex: 1 }}
                type="text"
                value={inputValue}
              />
              <div className="pointer-events-none absolute left-0 top-0 flex h-full w-full items-center px-3 py-2">
                <AnimatePresence mode="wait">
                  {showPlaceholder && !isActive && !inputValue ? (
                    <motion.span
                      animate="animate"
                      className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 select-none text-gray-400"
                      exit="exit"
                      initial="initial"
                      key={placeholderIndex}
                      style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        zIndex: 0,
                      }}
                      variants={placeholderContainerVariants}
                    >
                      {PLACEHOLDERS[placeholderIndex].split("").map((char, index) => (
                        <motion.span
                          key={index}
                          style={{ display: "inline-block" }}
                          variants={letterVariants}
                        >
                          {char === " " ? "\u00A0" : char}
                        </motion.span>
                      ))}
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>

            <button
              className={cn(
                "rounded-full p-3 transition",
                isPlainShell
                  ? "text-slate-500 hover:bg-sky-50 hover:text-sky-700"
                  : "hover:bg-gray-100",
              )}
              tabIndex={-1}
              title="Voice prompt"
              type="button"
            >
              <Mic size={20} />
            </button>
            <button
              className={cn(
                "flex items-center justify-center gap-1 rounded-full border p-3 font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none",
                isPlainShell
                  ? "border-sky-300 bg-[linear-gradient(135deg,#38bdf8_0%,#2563eb_100%)] shadow-[0_14px_28px_rgba(37,99,235,0.28)] hover:brightness-105"
                  : "border-slate-900 bg-slate-900 hover:bg-slate-800",
              )}
              disabled={!hasInput}
              onClick={handleSubmit}
              title="Send to Vormex-AI"
              type="button"
            >
              <Send size={18} />
            </button>
          </div>

          <motion.div
            animate={isActive || inputValue ? "visible" : "hidden"}
            className="flex w-full items-center justify-start px-4 text-sm"
            initial="hidden"
            style={{ marginTop: 8 }}
            variants={{
              hidden: {
                opacity: 0,
                y: 20,
                pointerEvents: "none" as const,
                transition: { duration: 0.25 },
              },
              visible: {
                opacity: 1,
                y: 0,
                pointerEvents: "auto" as const,
                transition: { duration: 0.35, delay: 0.08 },
              },
            }}
          >
            <div className="flex items-center gap-3">
              <button
                className={`group flex items-center gap-1 rounded-full px-4 py-2 font-medium transition-all ${
                  thinkActive
                    ? "bg-blue-600/10 text-blue-950 outline outline-blue-600/60"
                    : isPlainShell
                      ? "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
                onClick={(event) => {
                  event.stopPropagation();
                  setThinkActive((active) => !active);
                }}
                title="Study mode"
                type="button"
              >
                <Lightbulb
                  className="transition-all group-hover:fill-yellow-300"
                  size={18}
                />
                Study
              </button>

              <motion.button
                animate={{
                  width: deepSearchActive ? 125 : 36,
                  paddingLeft: deepSearchActive ? 8 : 9,
                }}
                className={`flex items-center justify-start gap-1 overflow-hidden whitespace-nowrap rounded-full px-4 py-2 font-medium transition ${
                  deepSearchActive
                    ? "bg-blue-600/10 text-blue-950 outline outline-blue-600/60"
                    : isPlainShell
                      ? "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
                initial={false}
                onClick={(event) => {
                  event.stopPropagation();
                  setDeepSearchActive((active) => !active);
                }}
                title="LMS search"
                type="button"
              >
                <div className="flex-1">
                  <Globe size={18} />
                </div>
                <motion.span
                  animate={{
                    opacity: deepSearchActive ? 1 : 0,
                  }}
                  className="pb-[2px]"
                  initial={false}
                >
                  LMS Search
                </motion.span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export { AIChatInput };
