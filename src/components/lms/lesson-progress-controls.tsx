"use client";

import { LoaderCircle, RotateCcw, Save, Trophy } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  type LmsLessonProgress,
  updateLmsLessonProgress,
} from "@/lib/lms-api";
import { createClient } from "@/lib/supabase/client";

type LessonProgressControlsProps = {
  lessonDurationMinutes: number;
  lessonId: string;
  initialProgress: LmsLessonProgress | null;
};

export function LessonProgressControls({
  lessonDurationMinutes,
  lessonId,
  initialProgress,
}: LessonProgressControlsProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedProgress, setSavedProgress] = useState(initialProgress);
  const [progressPercent, setProgressPercent] = useState(
    Math.round(initialProgress?.progressPercent ?? 0),
  );

  useEffect(() => {
    setSavedProgress(initialProgress);
    setProgressPercent(Math.round(initialProgress?.progressPercent ?? 0));
  }, [initialProgress]);

  const isBusy = isSaving;
  const estimatedTimeSpentSeconds = estimateTimeSpentSeconds(
    lessonDurationMinutes,
    progressPercent,
    savedProgress?.timeSpentSeconds ?? 0,
  );

  async function commitProgress(nextPercent: number) {
    const normalizedPercent = normalizePercent(nextPercent);

    setIsSaving(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setIsSaving(false);
      setError("Your session expired. Sign in again to track lesson progress.");
      return;
    }

    const result = await updateLmsLessonProgress(session.access_token, lessonId, {
      progressPercent: normalizedPercent,
      timeSpentSeconds: estimateTimeSpentSeconds(
        lessonDurationMinutes,
        normalizedPercent,
        savedProgress?.timeSpentSeconds ?? 0,
      ),
      isCompleted: normalizedPercent >= 100,
    });

    setIsSaving(false);

    if (!result.data) {
      setError(result.error ?? "Progress could not be saved.");
      return;
    }

    setSavedProgress(result.data.progress);
    setProgressPercent(Math.round(result.data.progress.progressPercent));
    setMessage(readProgressMessage(normalizedPercent));
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-end">
        <label
          className="grid gap-3"
          htmlFor="lesson-progress"
        >
          <span className="text-xs uppercase tracking-[0.24em] text-slate-500">
            Progress percent
          </span>
          <input
            className="h-3 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-slate-900"
            disabled={isBusy}
            id="lesson-progress"
            max={100}
            min={0}
            onChange={(event) => setProgressPercent(Number(event.target.value))}
            step={5}
            type="range"
            value={progressPercent}
          />
        </label>

        <div className="rounded-[1.35rem] border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
            Saved state
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            {savedProgress?.isCompleted
              ? "Completed"
              : savedProgress
                ? `${Math.round(savedProgress.progressPercent)}% tracked`
                : "Not started"}
          </p>
          <p className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-500">
            Estimated time {Math.round(estimatedTimeSpentSeconds / 60)} min
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Button
          className="h-11 rounded-full bg-slate-950 px-5 text-white transition hover:bg-slate-800"
          disabled={isBusy}
          onClick={() => void commitProgress(progressPercent)}
          type="button"
        >
          {isBusy ? (
            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save progress
        </Button>

        <Button
          className="h-11 rounded-full border border-slate-200 bg-slate-100 px-5 text-slate-700 transition hover:bg-slate-200"
          disabled={isBusy}
          onClick={() => void commitProgress(100)}
          type="button"
          variant="ghost"
        >
          <Trophy className="mr-2 h-4 w-4" />
          Mark complete
        </Button>

        <Button
          className="h-11 rounded-full border border-slate-200 bg-white px-5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          disabled={isBusy}
          onClick={() => void commitProgress(0)}
          type="button"
          variant="ghost"
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset
        </Button>
      </div>

      <div className="grid gap-2 text-sm">
        <p className="text-slate-600">
          Current selection: <span className="text-slate-950">{progressPercent}%</span>
        </p>
        {message ? (
          <p
            aria-live="polite"
            className="text-emerald-700"
          >
            {message}
          </p>
        ) : null}
        {error ? (
          <p
            aria-live="polite"
            className="text-amber-700"
          >
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function estimateTimeSpentSeconds(
  lessonDurationMinutes: number,
  progressPercent: number,
  existingTimeSpentSeconds: number,
) {
  if (progressPercent <= 0) {
    return 0;
  }

  const estimatedFromLesson = Math.round(
    Math.max(lessonDurationMinutes, 1) * 60 * (progressPercent / 100),
  );

  return Math.max(existingTimeSpentSeconds, estimatedFromLesson);
}

function normalizePercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function readProgressMessage(progressPercent: number) {
  if (progressPercent >= 100) {
    return "Lesson marked complete.";
  }

  if (progressPercent <= 0) {
    return "Lesson progress reset.";
  }

  return "Lesson progress saved.";
}
