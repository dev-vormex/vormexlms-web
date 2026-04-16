"use client";

import { ChevronDown, LoaderCircle, PencilLine, PlusCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  createLmsAssignment,
  type AssignmentType,
  type LmsAssignment,
  type LmsCourseDetailModule,
  updateLmsAssignment,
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

type AssignmentEditorFormProps =
  | {
      courseId: string;
      defaultExpanded?: boolean;
      mode: "create";
      modules: LmsCourseDetailModule[];
    }
  | {
      assignment: LmsAssignment;
      courseId: string;
      defaultExpanded?: boolean;
      mode: "update";
      modules: LmsCourseDetailModule[];
    };

export function AssignmentEditorForm(props: AssignmentEditorFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isExpanded, setIsExpanded] = useState(
    props.defaultExpanded ?? props.mode === "create",
  );
  const initialAssignment = props.mode === "update" ? props.assignment : null;
  const [moduleId, setModuleId] = useState(initialAssignment?.moduleId ?? "");
  const [lessonId, setLessonId] = useState(initialAssignment?.lessonId ?? "");
  const [title, setTitle] = useState(initialAssignment?.title ?? "");
  const [instructions, setInstructions] = useState(
    initialAssignment?.instructions ?? "",
  );
  const [submissionType, setSubmissionType] = useState<AssignmentType>(
    initialAssignment?.submissionType ?? "text",
  );
  const [pointsPossible, setPointsPossible] = useState(
    String(initialAssignment?.pointsPossible ?? 100),
  );
  const [dueAtLocal, setDueAtLocal] = useState(
    toDateTimeInputValue(initialAssignment?.dueAt ?? null),
  );
  const [allowLateSubmissions, setAllowLateSubmissions] = useState(
    initialAssignment?.allowLateSubmissions ?? false,
  );
  const [isPublished, setIsPublished] = useState(
    initialAssignment?.isPublished ?? false,
  );
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const lessonOptions = props.modules.flatMap((module) =>
    module.lessons.map((lesson) => ({
      id: lesson.id,
      moduleId: module.id,
      moduleTitle: module.title,
      title: lesson.title,
    })),
  );
  const visibleLessons = moduleId
    ? lessonOptions.filter((lesson) => lesson.moduleId === moduleId)
    : lessonOptions;

  function handleModuleChange(nextModuleId: string) {
    setModuleId(nextModuleId);

    if (!lessonId) {
      return;
    }

    const selectedLesson = lessonOptions.find((lesson) => lesson.id === lessonId);

    if (selectedLesson && nextModuleId && selectedLesson.moduleId !== nextModuleId) {
      setLessonId("");
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      setError(null);
      setMessage(null);

      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        setError("Your session expired. Sign in again to manage assignments.");
        return;
      }

      const payload = {
        moduleId: moduleId || null,
        lessonId: lessonId || null,
        title: title.trim(),
        instructions: instructions.trim() || null,
        submissionType,
        pointsPossible: Number(pointsPossible || 0),
        dueAt: dueAtLocal ? new Date(dueAtLocal).toISOString() : null,
        allowLateSubmissions,
        isPublished,
      };

      const result =
        props.mode === "create"
          ? await createLmsAssignment(session.access_token, props.courseId, payload)
          : await updateLmsAssignment(
              session.access_token,
              initialAssignment!.id,
              payload,
            );

      if (!result.data) {
        setError(result.error ?? "Assignment changes could not be saved.");
        return;
      }

      setMessage(
        props.mode === "create" ? "Assignment created." : "Assignment updated.",
      );
      router.refresh();
    });
  }

  return (
    <ManagementFormCard>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg text-white">
            {props.mode === "create" ? "Add assignment" : "Edit assignment"}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-white/58">
            {props.mode === "create"
              ? "Attach new work to this course, module, or lesson."
              : "Adjust deadlines, visibility, and where this assignment is linked."}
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
          {isExpanded ? "Hide editor" : props.mode === "create" ? "Open create form" : "Edit assignment"}
        </Button>
      </div>

      {isExpanded ? (
        <form
          className="mt-6 grid gap-5"
          onSubmit={handleSubmit}
        >
          <div className="grid gap-5 md:grid-cols-2">
            <ManagementField
              htmlFor={`${props.mode}-assignment-title-${initialAssignment?.id ?? "new"}`}
              label="Title"
            >
              <ManagementInput
                id={`${props.mode}-assignment-title-${initialAssignment?.id ?? "new"}`}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Assignment title"
                required
                value={title}
              />
            </ManagementField>

            <ManagementField
              htmlFor={`${props.mode}-assignment-type-${initialAssignment?.id ?? "new"}`}
              label="Submission type"
            >
              <ManagementSelect
                id={`${props.mode}-assignment-type-${initialAssignment?.id ?? "new"}`}
                onChange={(event) =>
                  setSubmissionType(event.target.value as AssignmentType)
                }
                value={submissionType}
              >
                <option value="text">Text</option>
                <option value="file">File</option>
                <option value="link">Link</option>
              </ManagementSelect>
            </ManagementField>

            <ManagementField
              htmlFor={`${props.mode}-assignment-module-${initialAssignment?.id ?? "new"}`}
              label="Module"
            >
              <ManagementSelect
                id={`${props.mode}-assignment-module-${initialAssignment?.id ?? "new"}`}
                onChange={(event) => handleModuleChange(event.target.value)}
                value={moduleId}
              >
                <option value="">Course-level assignment</option>
                {props.modules.map((module) => (
                  <option
                    key={module.id}
                    value={module.id}
                  >
                    {`Module ${module.position}: ${module.title}`}
                  </option>
                ))}
              </ManagementSelect>
            </ManagementField>

            <ManagementField
              htmlFor={`${props.mode}-assignment-lesson-${initialAssignment?.id ?? "new"}`}
              label="Lesson"
            >
              <ManagementSelect
                id={`${props.mode}-assignment-lesson-${initialAssignment?.id ?? "new"}`}
                onChange={(event) => setLessonId(event.target.value)}
                value={lessonId}
              >
                <option value="">No linked lesson</option>
                {visibleLessons.map((lesson) => (
                  <option
                    key={lesson.id}
                    value={lesson.id}
                  >
                    {moduleId
                      ? lesson.title
                      : `${lesson.moduleTitle}: ${lesson.title}`}
                  </option>
                ))}
              </ManagementSelect>
            </ManagementField>

            <ManagementField
              htmlFor={`${props.mode}-assignment-points-${initialAssignment?.id ?? "new"}`}
              label="Points possible"
            >
              <ManagementInput
                id={`${props.mode}-assignment-points-${initialAssignment?.id ?? "new"}`}
                min={0}
                onChange={(event) => setPointsPossible(event.target.value)}
                type="number"
                value={pointsPossible}
              />
            </ManagementField>

            <ManagementField
              htmlFor={`${props.mode}-assignment-due-${initialAssignment?.id ?? "new"}`}
              label="Due at"
            >
              <ManagementInput
                id={`${props.mode}-assignment-due-${initialAssignment?.id ?? "new"}`}
                onChange={(event) => setDueAtLocal(event.target.value)}
                type="datetime-local"
                value={dueAtLocal}
              />
            </ManagementField>
          </div>

          <ManagementField
            htmlFor={`${props.mode}-assignment-instructions-${initialAssignment?.id ?? "new"}`}
            label="Instructions"
          >
            <ManagementTextarea
              id={`${props.mode}-assignment-instructions-${initialAssignment?.id ?? "new"}`}
              onChange={(event) => setInstructions(event.target.value)}
              placeholder="Explain what learners should submit and how it will be reviewed."
              value={instructions}
            />
          </ManagementField>

          <div className="grid gap-4 md:grid-cols-2">
            <ManagementCheckbox
              checked={allowLateSubmissions}
              hint="If disabled, students cannot submit after the due date."
              id={`${props.mode}-assignment-late-${initialAssignment?.id ?? "new"}`}
              label="Allow late submissions"
              onChange={setAllowLateSubmissions}
            />
            <ManagementCheckbox
              checked={isPublished}
              id={`${props.mode}-assignment-published-${initialAssignment?.id ?? "new"}`}
              label="Assignment is published"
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
              {props.mode === "create" ? "Create assignment" : "Save assignment"}
            </Button>

            {message ? <ManagementNotice tone="success">{message}</ManagementNotice> : null}
            {error ? <ManagementNotice tone="error">{error}</ManagementNotice> : null}
          </div>
        </form>
      ) : null}
    </ManagementFormCard>
  );
}

function toDateTimeInputValue(value: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);

  return local.toISOString().slice(0, 16);
}
