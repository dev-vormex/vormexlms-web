"use client";

import { ChevronDown, LoaderCircle, PencilLine, PlusCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  createLmsLesson,
  type LessonKind,
  type LmsCourseDetailModule,
  updateLmsLesson,
} from "@/lib/lms-api";
import { createClient } from "@/lib/supabase/client";

import {
  ManagementCheckbox,
  ManagementField,
  ManagementFormCard,
  ManagementInput,
  ManagementNotice,
  ManagementSelect,
  ManagementTextarea,
} from "./management-form-primitives";

type LessonEditorFormProps =
  | {
      defaultExpanded?: boolean;
      mode: "create";
      moduleId: string;
      nextPosition: number;
    }
  | {
      defaultExpanded?: boolean;
      lesson: LmsCourseDetailModule["lessons"][number];
      mode: "update";
    };

export function LessonEditorForm(props: LessonEditorFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isExpanded, setIsExpanded] = useState(
    props.defaultExpanded ?? props.mode === "create",
  );
  const initialLesson = props.mode === "update" ? props.lesson : null;
  const initialPosition =
    props.mode === "create" ? props.nextPosition : (initialLesson?.position ?? 1);
  const [title, setTitle] = useState(initialLesson?.title ?? "");
  const [summary, setSummary] = useState(initialLesson?.summary ?? "");
  const [kind, setKind] = useState<LessonKind>(initialLesson?.kind ?? "article");
  const [position, setPosition] = useState(String(initialPosition));
  const [durationMinutes, setDurationMinutes] = useState(
    String(initialLesson?.durationMinutes ?? 10),
  );
  const [contentText, setContentText] = useState(
    stringifyLessonContent(initialLesson?.content),
  );
  const [videoUrl, setVideoUrl] = useState(initialLesson?.videoUrl ?? "");
  const [isPreview, setIsPreview] = useState(initialLesson?.isPreview ?? false);
  const [isPublished, setIsPublished] = useState(
    initialLesson?.isPublished ?? false,
  );
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    let parsedContent: unknown = { blocks: [] };

    try {
      parsedContent = JSON.parse(contentText);
    } catch {
      setError("Lesson content must be valid JSON.");
      setMessage(null);
      return;
    }

    startTransition(async () => {
      setError(null);
      setMessage(null);

      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        setError("Your session expired. Sign in again to manage lessons.");
        return;
      }

      const payload = {
        title: title.trim(),
        summary: summary.trim() || null,
        kind,
        position: Number(position || 1),
        durationMinutes: Number(durationMinutes || 0),
        content: parsedContent,
        videoUrl: videoUrl.trim() || null,
        isPreview,
        isPublished,
      };

      const result =
        props.mode === "create"
          ? await createLmsLesson(session.access_token, props.moduleId, payload)
          : await updateLmsLesson(session.access_token, initialLesson!.id, payload);

      if (!result.data) {
        setError(result.error ?? "Lesson changes could not be saved.");
        return;
      }

      setMessage(props.mode === "create" ? "Lesson created." : "Lesson updated.");
      router.refresh();
    });
  }

  return (
    <ManagementFormCard>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg text-white">
            {props.mode === "create" ? "Add lesson" : "Edit lesson"}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-white/58">
            {props.mode === "create"
              ? "Create the next lesson inside this module."
              : "Update structure, visibility, and lesson content."}
          </p>
        </div>
        <Button
          className="h-10 rounded-full border border-white/10 bg-white/10 px-4 text-white transition hover:bg-white/16"
          onClick={() => setIsExpanded((value) => !value)}
          type="button"
          variant="ghost"
        >
          <ChevronDown
            className={`mr-2 h-4 w-4 transition ${isExpanded ? "rotate-180" : ""}`}
          />
          {isExpanded ? "Hide editor" : props.mode === "create" ? "Open create form" : "Edit lesson"}
        </Button>
      </div>

      {isExpanded ? (
        <form
          className="mt-6 grid gap-5"
          onSubmit={handleSubmit}
        >
          <div className="grid gap-5 md:grid-cols-2">
            <ManagementField
              htmlFor={`${props.mode}-lesson-title-${initialLesson?.id ?? "new"}`}
              label="Title"
            >
              <ManagementInput
                id={`${props.mode}-lesson-title-${initialLesson?.id ?? "new"}`}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Lesson title"
                required
                value={title}
              />
            </ManagementField>

            <ManagementField
              htmlFor={`${props.mode}-lesson-kind-${initialLesson?.id ?? "new"}`}
              label="Kind"
            >
              <ManagementSelect
                id={`${props.mode}-lesson-kind-${initialLesson?.id ?? "new"}`}
                onChange={(event) => setKind(event.target.value as LessonKind)}
                value={kind}
              >
                <option value="article">Article</option>
                <option value="video">Video</option>
                <option value="quiz">Quiz</option>
                <option value="live">Live</option>
              </ManagementSelect>
            </ManagementField>

            <ManagementField
              htmlFor={`${props.mode}-lesson-position-${initialLesson?.id ?? "new"}`}
              label="Position"
            >
              <ManagementInput
                id={`${props.mode}-lesson-position-${initialLesson?.id ?? "new"}`}
                min={1}
                onChange={(event) => setPosition(event.target.value)}
                type="number"
                value={position}
              />
            </ManagementField>

            <ManagementField
              htmlFor={`${props.mode}-lesson-duration-${initialLesson?.id ?? "new"}`}
              label="Duration in minutes"
            >
              <ManagementInput
                id={`${props.mode}-lesson-duration-${initialLesson?.id ?? "new"}`}
                min={0}
                onChange={(event) => setDurationMinutes(event.target.value)}
                type="number"
                value={durationMinutes}
              />
            </ManagementField>

            <ManagementField
              htmlFor={`${props.mode}-lesson-video-${initialLesson?.id ?? "new"}`}
              label="Video URL"
            >
              <ManagementInput
                id={`${props.mode}-lesson-video-${initialLesson?.id ?? "new"}`}
                onChange={(event) => setVideoUrl(event.target.value)}
                placeholder="https://videos.example.com/lesson"
                type="url"
                value={videoUrl}
              />
            </ManagementField>
          </div>

          <ManagementField
            htmlFor={`${props.mode}-lesson-summary-${initialLesson?.id ?? "new"}`}
            label="Summary"
          >
            <ManagementTextarea
              className="min-h-[140px]"
              id={`${props.mode}-lesson-summary-${initialLesson?.id ?? "new"}`}
              onChange={(event) => setSummary(event.target.value)}
              placeholder="Give learners a short preview of this lesson."
              value={summary}
            />
          </ManagementField>

          <ManagementField
            hint='Use either legacy blocks or the structured topic format: `{ "template": "python_topic", "learning": { ... }, "practice": { ... } }`.'
            htmlFor={`${props.mode}-lesson-content-${initialLesson?.id ?? "new"}`}
            label="Content JSON"
          >
            <ManagementTextarea
              className="min-h-[240px] font-mono text-xs"
              id={`${props.mode}-lesson-content-${initialLesson?.id ?? "new"}`}
              onChange={(event) => setContentText(event.target.value)}
              value={contentText}
            />
          </ManagementField>

          <div className="grid gap-4 md:grid-cols-2">
            <ManagementCheckbox
              checked={isPreview}
              id={`${props.mode}-lesson-preview-${initialLesson?.id ?? "new"}`}
              label="Lesson is previewable"
              onChange={setIsPreview}
            />
            <ManagementCheckbox
              checked={isPublished}
              id={`${props.mode}-lesson-published-${initialLesson?.id ?? "new"}`}
              label="Lesson is published"
              onChange={setIsPublished}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              className="h-11 rounded-full bg-white px-5 text-slate-950 transition hover:bg-white/90"
              disabled={isPending}
              type="submit"
            >
              {isPending ? (
                <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
              ) : props.mode === "create" ? (
                <PlusCircle className="mr-2 h-4 w-4" />
              ) : (
                <PencilLine className="mr-2 h-4 w-4" />
              )}
              {props.mode === "create" ? "Create lesson" : "Save lesson"}
            </Button>

            {message ? <ManagementNotice tone="success">{message}</ManagementNotice> : null}
            {error ? <ManagementNotice tone="error">{error}</ManagementNotice> : null}
          </div>
        </form>
      ) : null}
    </ManagementFormCard>
  );
}

function stringifyLessonContent(content: unknown) {
  if (content) {
    return JSON.stringify(content, null, 2);
  }

  return JSON.stringify(
    {
      template: "python_topic",
      objective:
        "Help the learner understand the concept first, then prove it through required practice.",
      tags: ["#Beginner", "#Python"],
      overview:
        "Separate learning from practice so the student sees the idea, watches a walkthrough, and then passes both checks.",
      learning: {
        concept: {
          title: "Concept",
          description: "Short explanation of the core idea.",
          durationMinutes: 12,
          bunnyId: null,
          videoUrl: null,
          why: "Explain why this topic matters before teaching syntax.",
          highlights: ["Key idea one", "Key idea two"],
        },
        deepDive: {
          title: "Deep Dive",
          summary: "Text summary with examples and edge cases.",
          paragraphs: [
            "Use this area for markdown-like reading content stored as structured JSON.",
          ],
          bullets: ["Point one", "Point two"],
          codeSample: 'print("Example code")',
          ppt: {
            title: "Embedded deck",
            embedUrl: null,
            slides: [],
          },
        },
        walkthrough: {
          title: "Coding Walkthrough",
          description: "Step-by-step guided problem solving.",
          durationMinutes: 18,
          bunnyId: null,
          videoUrl: null,
          highlights: ["Trace the solution", "Explain the pattern"],
        },
      },
      practice: {
        mcq: {
          title: "Practice Set",
          concept: "MCQ check for the topic.",
          passPercentage: 70,
          questions: [
            {
              prompt: "Sample question",
              options: ["Option A", "Option B", "Option C"],
              answerIndex: 0,
              explanation: "Replace this with the real explanation.",
            },
          ],
        },
        coding: {
          title: "Coding Sandbox",
          prompt: "Describe the Python task the learner must solve.",
          starterCode: 'print("Start coding")',
          stdin: "",
          expectedOutput: "",
          hints: ["Hint one", "Hint two"],
        },
      },
    },
    null,
    2,
  );
}
