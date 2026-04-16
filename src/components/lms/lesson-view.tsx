import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock3,
  FilePenLine,
  FileText,
  Layers3,
  PlayCircle,
} from "lucide-react";
import { Suspense } from "react";

import { LessonContent } from "@/components/lms/lesson-content";
import { LessonNotesPanel } from "@/components/lms/lesson-notes-panel";
import { LessonProgressControls } from "@/components/lms/lesson-progress-controls";
import {
  LmsBadge,
  LmsEmptyState,
  LmsMetaItem,
  LmsPanel,
  LmsQuickLink,
  LmsSectionHeading,
  LmsShell,
  formatLmsDateTime,
} from "@/components/lms/learning-shell";
import { Button } from "@/components/ui/button";
import type {
  LmsApiResult,
  LmsCourseDetailResponse,
  LmsLessonDetailResponse,
} from "@/lib/lms-api";

type LessonViewProps = {
  courseRequest: Promise<LmsApiResult<LmsCourseDetailResponse>>;
  lessonData: LmsLessonDetailResponse;
  userEmail: string | null;
};

export function LessonView({
  courseRequest,
  lessonData,
  userEmail,
}: LessonViewProps) {
  const { lesson, module, course, progress, assignments, viewer } = lessonData;

  return (
    <LmsShell
      activeSection="courses"
      copy="Read the lesson, keep module context visible, and move back to the wider course outline whenever you need the broader path."
      eyebrow="LESSON PAGE"
      title={lesson.title}
      userEmail={userEmail}
      aside={
        <>
          <LmsPanel className="p-6 sm:p-7">
            <LmsSectionHeading
              eyebrow="Lesson State"
              title="Current learning context"
            />
            <div className="mt-6 space-y-4">
              <LmsMetaItem
                label="Course"
                value={course.title}
              />
              <LmsMetaItem
                label="Module"
                value={module.title}
              />
              <LmsMetaItem
                label="Progress"
                value={
                  progress
                    ? `${Math.round(progress.progressPercent)}%`
                    : lesson.isPreview
                      ? "Preview"
                      : "Not started"
                }
              />
            </div>
          </LmsPanel>

          <LmsPanel className="p-6 sm:p-7">
            <LmsSectionHeading
              eyebrow="Quick Moves"
              title="Navigate the path."
            />
            <div className="mt-6 flex flex-col gap-3">
              <LmsQuickLink
                href={`/courses/${course.slug}`}
                label="Back to course"
                note="Return to the module and lesson outline."
              />
              <LmsQuickLink
                href="/courses"
                label="Open catalog"
                note="Move back to the course listing."
              />
            </div>
          </LmsPanel>

          <LmsPanel className="p-6 sm:p-7">
            <LmsSectionHeading
              eyebrow="Notes"
              title="Keep revision points here"
            />
            <div className="mt-6">
              <LessonNotesPanel
                lessonKey={lesson.id}
                textareaClassName="min-h-[260px]"
              />
            </div>
          </LmsPanel>
        </>
      }
    >
      <LmsPanel className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <LmsBadge>{lesson.kind}</LmsBadge>
              {lesson.isPreview ? <LmsBadge>preview</LmsBadge> : null}
              {progress?.isCompleted ? <LmsBadge>completed</LmsBadge> : null}
            </div>

            <p className="mt-5 text-base leading-relaxed text-slate-600">
              {lesson.summary ??
                "This lesson is part of the current student learning path."}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2">
                <Layers3 className="h-4 w-4" />
                Module {module.position}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock3 className="h-4 w-4" />
                {lesson.durationMinutes} min
              </span>
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Updated {formatLmsDateTime(lesson.updatedAt)}
              </span>
            </div>
          </div>

          <div className="w-full max-w-sm space-y-3 lg:w-[320px]">
            <LmsMetaItem
              label="Last Viewed"
              value={formatLmsDateTime(progress?.lastViewedAt ?? null)}
            />
            <Button
              asChild
              className="h-12 w-full rounded-full bg-slate-950 px-6 text-white transition hover:bg-slate-800"
            >
              <Link href={`/courses/${course.slug}`}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to course
              </Link>
            </Button>
          </div>
        </div>
      </LmsPanel>

      <LmsPanel className="p-6 sm:p-8">
        <LmsSectionHeading
          eyebrow="Progress Tracking"
          title="Persist this lesson state"
        />
        <div className="mt-6">
          <LessonProgressControls
            initialProgress={progress}
            lessonDurationMinutes={lesson.durationMinutes}
            lessonId={lesson.id}
          />
        </div>
      </LmsPanel>

      <LmsPanel className="p-6 sm:p-8">
        <LmsSectionHeading
          eyebrow="Lesson Content"
          title="Read and continue"
        />
        <div className="mt-6">
          <LessonContent content={lesson.content} />
        </div>
      </LmsPanel>

      <LmsPanel className="p-6 sm:p-8">
        <LmsSectionHeading
          eyebrow="Module Outline"
          title="Other lessons in this module"
        />
        <Suspense fallback={<ModuleOutlineLoadingState />}>
          <LessonModuleOutline
            courseRequest={courseRequest}
            currentLessonId={lesson.id}
            moduleId={module.id}
          />
        </Suspense>
      </LmsPanel>

      <LmsPanel className="p-6 sm:p-8">
        <LmsSectionHeading
          eyebrow="Attached Assignments"
          title="Work connected to this lesson"
        />
        <div className="mt-6 grid gap-4">
          {assignments.length > 0 ? (
            assignments.map((assignment) => (
              <div
                className="rounded-[1.6rem] border border-slate-200 bg-slate-50 p-5"
                key={assignment.id}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <LmsBadge>{assignment.submissionType}</LmsBadge>
                      <LmsBadge>{assignment.isPublished ? "published" : "draft"}</LmsBadge>
                    </div>
                    <h3 className="mt-4 text-xl text-slate-950">{assignment.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {assignment.instructions ??
                        "This assignment is attached to the current lesson and is ready for draft or final submission."}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[340px]">
                    <LmsMetaItem
                      label="Due"
                      value={formatLmsDateTime(assignment.dueAt)}
                    />
                    <LmsMetaItem
                      label="Points"
                      value={`${assignment.pointsPossible}`}
                    />
                    <Button
                      asChild
                      className="h-11 rounded-full bg-slate-950 px-5 text-white transition hover:bg-slate-800 sm:col-span-2"
                    >
                      <Link href={`/assignments/${assignment.id}`}>
                        <FilePenLine className="mr-2 h-4 w-4" />
                        {viewer.canManage ? "Review assignment" : "Open assignment"}
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <LmsEmptyState
              body="No assignments are attached to this lesson yet."
              icon={<FileText className="h-5 w-5" />}
              title="No lesson assignments"
            />
          )}
        </div>
      </LmsPanel>
    </LmsShell>
  );
}

async function LessonModuleOutline({
  courseRequest,
  currentLessonId,
  moduleId,
}: {
  courseRequest: Promise<LmsApiResult<LmsCourseDetailResponse>>;
  currentLessonId: string;
  moduleId: string;
}) {
  const courseResult = await courseRequest;
  const currentModule = courseResult.data?.course.modules.find(
    (entry) => entry.id === moduleId,
  );

  return (
    <div className="mt-6 grid gap-3">
      {courseResult.error ? (
        <div className="rounded-[1.35rem] border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-700">
          {courseResult.error}
        </div>
      ) : null}

      {currentModule?.lessons.length ? (
        currentModule.lessons.map((entry) => {
          const isCurrent = entry.id === currentLessonId;

          return (
            <div
              className={`rounded-[1.5rem] border p-4 ${
                isCurrent
                  ? "border-slate-300 bg-slate-100"
                  : "border-slate-200 bg-slate-50"
              }`}
              key={entry.id}
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <LmsBadge>{entry.kind}</LmsBadge>
                    {entry.isPreview ? <LmsBadge>preview</LmsBadge> : null}
                    {entry.progress?.isCompleted ? <LmsBadge>completed</LmsBadge> : null}
                  </div>
                  <h3 className="mt-3 text-lg text-slate-950">{entry.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {entry.summary ?? "This lesson continues the current module."}
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <LmsMetaItem
                    label="Progress"
                    value={
                      entry.progress
                        ? `${Math.round(entry.progress.progressPercent)}%`
                        : entry.isPreview
                          ? "Preview"
                          : "Open"
                    }
                  />
                  {isCurrent ? (
                    <div className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-5 text-sm text-slate-700">
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Current lesson
                    </div>
                  ) : (
                    <Button
                      asChild
                      className="h-11 rounded-full bg-slate-950 px-5 text-white transition hover:bg-slate-800"
                    >
                      <Link href={`/lessons/${entry.id}`}>
                        <PlayCircle className="mr-2 h-4 w-4" />
                        Open lesson
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })
      ) : (
        <LmsEmptyState
          body="The rest of the module outline is not available yet."
          icon={<Layers3 className="h-5 w-5" />}
          title="No outline available"
        />
      )}
    </div>
  );
}

function ModuleOutlineLoadingState() {
  return (
    <div className="mt-6 grid gap-3 animate-pulse">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4"
          key={`outline-${index}`}
        >
          <div className="h-4 w-28 rounded-full bg-slate-200" />
          <div className="mt-4 h-6 max-w-sm rounded-full bg-slate-200/90" />
          <div className="mt-3 h-4 rounded-full bg-slate-200/80" />
        </div>
      ))}
    </div>
  );
}
