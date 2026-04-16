"use client";

import { LoaderCircle, Save } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  fetchLmsLessonNotes,
  saveLmsLessonNotes,
} from "@/lib/lms-api";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type LessonNotesPanelProps = {
  className?: string;
  initialValue?: string;
  lessonKey: string;
  placeholder?: string;
  textareaClassName?: string;
};

export function LessonNotesPanel({
  className,
  initialValue = "",
  lessonKey,
  placeholder = "Write your notes for this concept here.",
  textareaClassName,
}: LessonNotesPanelProps) {
  const [content, setContent] = useState(initialValue);
  const [savedContent, setSavedContent] = useState(initialValue);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasLoadedRef = useRef(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    let isCancelled = false;

    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }

    requestIdRef.current += 1;
    hasLoadedRef.current = false;
    setContent(initialValue);
    setSavedContent(initialValue);
    setIsLoading(true);
    setIsSaving(false);
    setStatus(null);
    setError(null);

    void (async () => {
      const accessToken = await readAccessToken();

      if (!accessToken) {
        if (isCancelled) {
          return;
        }

        hasLoadedRef.current = true;
        setIsLoading(false);
        setError("Your session expired. Sign in again to load notes.");
        return;
      }

      const result = await fetchLmsLessonNotes(accessToken, lessonKey);

      if (isCancelled) {
        return;
      }

      hasLoadedRef.current = true;
      setIsLoading(false);

      if (!result.data) {
        setError(result.error ?? "Notes could not be loaded.");
        return;
      }

      const nextContent = result.data.note?.content ?? initialValue;

      setContent(nextContent);
      setSavedContent(nextContent);
      setError(null);
      setStatus(
        result.data.note
          ? "Saved notes loaded."
          : "Notes autosave to your account for this concept.",
      );
    })();

    return () => {
      isCancelled = true;

      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }
    };
  }, [initialValue, lessonKey]);

  const persistNotes = useCallback(
    async (nextContent: string) => {
      requestIdRef.current += 1;
      const requestId = requestIdRef.current;

      setIsSaving(true);
      setError(null);
      setStatus("Saving notes...");

      const accessToken = await readAccessToken();

      if (!accessToken) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        setIsSaving(false);
        setError("Your session expired. Sign in again to save notes.");
        return;
      }

      const result = await saveLmsLessonNotes(accessToken, lessonKey, {
        content: nextContent,
      });

      if (requestId !== requestIdRef.current) {
        return;
      }

      setIsSaving(false);

      if (!result.data) {
        setError(result.error ?? "Notes could not be saved.");
        return;
      }

      setSavedContent(result.data.note.content);
      setStatus("Notes saved to your account.");
    },
    [lessonKey],
  );

  useEffect(() => {
    if (!hasLoadedRef.current || isLoading || content === savedContent) {
      return;
    }

    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }

    setStatus("Changes pending save...");
    autosaveTimerRef.current = setTimeout(() => {
      autosaveTimerRef.current = null;
      void persistNotes(content);
    }, 900);

    return () => {
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }
    };
  }, [content, isLoading, persistNotes, savedContent]);

  const isDirty = content !== savedContent;
  const isBusy = isLoading || isSaving;

  function handleSaveNow() {
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }

    void persistNotes(content);
  }

  return (
    <div className={cn("grid gap-4", className)}>
      <textarea
        className={cn(
          "min-h-[280px] w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-relaxed text-slate-700 outline-none transition focus:border-slate-400",
          textareaClassName,
        )}
        onChange={(event) => setContent(event.target.value)}
        placeholder={placeholder}
        value={content}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          aria-live="polite"
          className={cn(
            "text-sm",
            error
              ? "text-amber-700"
              : isSaving
                ? "text-slate-700"
                : "text-slate-500",
          )}
        >
          {error ??
            status ??
            (isLoading
              ? "Loading saved notes..."
              : "Notes autosave to your account for this lesson.")}
        </p>

        <Button
          className="h-10 rounded-full bg-slate-950 px-4 text-white transition hover:bg-slate-800"
          disabled={isBusy || !isDirty}
          onClick={handleSaveNow}
          type="button"
        >
          {isSaving ? (
            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save now
        </Button>
      </div>
    </div>
  );
}

async function readAccessToken() {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return session?.access_token ?? null;
}
