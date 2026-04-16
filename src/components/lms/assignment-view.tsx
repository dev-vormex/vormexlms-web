import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock3,
  FileText,
  Layers3,
  Link2,
  ShieldCheck,
} from "lucide-react";
import type { ReactNode } from "react";

import { AssignmentSubmissionForm } from "@/components/lms/assignment-submission-form";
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
import type { LmsAssignmentDetailResponse } from "@/lib/lms-api";

type AssignmentViewProps = {
  data: LmsAssignmentDetailResponse;
  userEmail: string | null;
};

export function AssignmentView({ data, userEmail }: AssignmentViewProps) {
  const { assignment, course, lesson, module, submission, submissions, viewer } = data;

  return (
    <LmsShell
      activeSection={viewer.canManage ? "manage" : "courses"}
      copy="Review the brief, keep the related course context visible, and save or submit work without leaving the LMS path."
      eyebrow="ASSIGNMENT WORKSPACE"
      title={assignment.title}
      userEmail={userEmail}
      aside={
        <>
          <LmsPanel className="p-6 sm:p-7">
            <LmsSectionHeading
              eyebrow="Assignment State"
              title="Current context"
            />
            <div className="mt-6 space-y-4">
              <LmsMetaItem
                label="Course"
                value={course.title}
              />
              <LmsMetaItem
                label="Module"
                value={module?.title ?? "Course-level assignment"}
              />
              <LmsMetaItem
                label="Due"
                value={formatLmsDateTime(assignment.dueAt)}
              />
              <LmsMetaItem
                label="Submission"
                value={submission?.status ?? (viewer.canSubmit ? "Not started" : "Review mode")}
              />
            </div>
          </LmsPanel>

          <LmsPanel className="p-6 sm:p-7">
            <LmsSectionHeading
              eyebrow="Quick Moves"
              title="Stay on the path."
            />
            <div className="mt-6 flex flex-col gap-3">
              <LmsQuickLink
                href={`/courses/${course.slug}`}
                label="Back to course"
                note="Return to the wider learning path."
              />
              {lesson ? (
                <LmsQuickLink
                  href={`/lessons/${lesson.id}`}
                  label="Open linked lesson"
                  note="Move back to the lesson that spawned this work."
                />
              ) : null}
              <LmsQuickLink
                href="/courses"
                label="Open catalog"
                note="Move back to the course listing."
              />
            </div>
          </LmsPanel>

          {viewer.canManage ? (
            <LmsPanel className="p-6 sm:p-7">
              <LmsSectionHeading
                eyebrow="Review Queue"
                title="Manager view"
              />
              <p className="mt-4 text-sm leading-relaxed text-white/68">
                This route also works for instructors and admins. Phase 5 focuses on
                student submission, but recent learner submissions are visible here.
              </p>
              <div className="mt-4 space-y-4">
                <LmsMetaItem
                  label="Submissions"
                  value={`${submissions?.length ?? 0}`}
                />
                <LmsMetaItem
                  label="Can submit"
                  value={viewer.canSubmit ? "Yes" : "No"}
                />
              </div>
            </LmsPanel>
          ) : null}
        </>
      }
    >
      <LmsPanel className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <LmsBadge>{assignment.submissionType}</LmsBadge>
              <LmsBadge>{assignment.isPublished ? "published" : "draft"}</LmsBadge>
              {submission?.status ? <LmsBadge>{submission.status}</LmsBadge> : null}
            </div>

            <p className="mt-5 text-base leading-relaxed text-white/72">
              {assignment.instructions ??
                "The assignment brief is available below. Save work as draft while you are iterating, then submit when it is ready."}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-white/56">
              <span className="inline-flex items-center gap-2">
                <Layers3 className="h-4 w-4" />
                {module ? `Module ${module.position}` : "Course assignment"}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock3 className="h-4 w-4" />
                Due {formatLmsDateTime(assignment.dueAt)}
              </span>
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                {assignment.pointsPossible} points
              </span>
            </div>
          </div>

          <div className="w-full max-w-sm space-y-3 lg:w-[320px]">
            <Button
              asChild
              className="h-12 w-full rounded-full bg-white px-6 text-slate-950 transition hover:bg-white/90"
            >
              <Link href={`/courses/${course.slug}`}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to course
              </Link>
            </Button>
            {lesson ? (
              <Button
                asChild
                className="h-12 w-full rounded-full border border-white/10 bg-white/10 px-6 text-white transition hover:bg-white/16"
                variant="ghost"
              >
                <Link href={`/lessons/${lesson.id}`}>
                  <FileText className="mr-2 h-4 w-4" />
                  Open linked lesson
                </Link>
              </Button>
            ) : null}
          </div>
        </div>
      </LmsPanel>

      <LmsPanel className="p-6 sm:p-8">
        <LmsSectionHeading
          eyebrow="Assignment Brief"
          title="What needs to be delivered"
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <LmsMetaItem
            label="Submission type"
            value={assignment.submissionType}
          />
          <LmsMetaItem
            label="Late policy"
            value={assignment.allowLateSubmissions ? "Allowed" : "Closed after due date"}
          />
          <LmsMetaItem
            label="Linked lesson"
            value={lesson?.title ?? "No specific lesson"}
          />
          <LmsMetaItem
            label="Updated"
            value={formatLmsDateTime(assignment.updatedAt)}
          />
        </div>
        <div className="mt-6 rounded-[1.6rem] border border-white/10 bg-slate-950/28 p-5">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/72">
            {assignment.instructions ??
              "No written instructions were attached to this assignment yet."}
          </p>
        </div>
      </LmsPanel>

      {viewer.canSubmit ? (
        <LmsPanel className="p-6 sm:p-8">
          <LmsSectionHeading
            eyebrow="Your Submission"
            title="Save draft or send the final work"
          />
          <div className="mt-6">
            <AssignmentSubmissionForm
              assignment={assignment}
              initialSubmission={submission}
            />
          </div>
        </LmsPanel>
      ) : (
        <LmsPanel className="p-6 sm:p-8">
          <LmsSectionHeading
            eyebrow="Recent Submissions"
            title="Latest learner activity"
          />
          <div className="mt-6 grid gap-4">
            {submissions && submissions.length > 0 ? (
              submissions.map((entry) => (
                <div
                  className="rounded-[1.5rem] border border-white/10 bg-slate-950/28 p-5"
                  key={entry.id}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <LmsBadge>{entry.status}</LmsBadge>
                        {entry.score !== null ? <LmsBadge>{`${entry.score} pts`}</LmsBadge> : null}
                      </div>
                      <h3 className="mt-4 text-lg text-white">
                        {entry.student?.fullName ?? entry.student?.email ?? "Student"}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-white/66">
                        {entry.textResponse ??
                          entry.linkUrl ??
                          entry.attachmentUrl ??
                          "No response body was attached to this submission."}
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[280px]">
                      <LmsMetaItem
                        label="Updated"
                        value={formatLmsDateTime(entry.updatedAt)}
                      />
                      <LmsMetaItem
                        label="Submitted"
                        value={formatLmsDateTime(entry.submittedAt)}
                      />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <LmsEmptyState
                body="Student submissions will appear here once work starts arriving for this assignment."
                icon={<ShieldCheck className="h-5 w-5" />}
                title="No submissions yet"
              />
            )}
          </div>
        </LmsPanel>
      )}

      <LmsPanel className="p-6 sm:p-8">
        <LmsSectionHeading
          eyebrow="Linked Context"
          title="Course and lesson connections"
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <ContextCard
            copy={course.shortDescription ?? "This assignment belongs to an active LMS course."}
            href={`/courses/${course.slug}`}
            icon={<BookOpen className="h-4 w-4" />}
            label="Course"
            title={course.title}
          />
          <ContextCard
            copy={module?.description ?? "This assignment may sit at the course level instead of one module."}
            href={`/courses/${course.slug}`}
            icon={<Layers3 className="h-4 w-4" />}
            label="Module"
            title={module?.title ?? "Course-level assignment"}
          />
          <ContextCard
            copy={lesson?.summary ?? "No single lesson is attached to this assignment."}
            href={lesson ? `/lessons/${lesson.id}` : `/courses/${course.slug}`}
            icon={<Link2 className="h-4 w-4" />}
            label="Lesson"
            title={lesson?.title ?? "No linked lesson"}
          />
        </div>
      </LmsPanel>
    </LmsShell>
  );
}

function ContextCard({
  copy,
  href,
  icon,
  label,
  title,
}: {
  copy: string;
  href: string;
  icon: ReactNode;
  label: string;
  title: string;
}) {
  return (
    <Link
      className="rounded-[1.55rem] border border-white/10 bg-white/6 p-5 transition hover:bg-white/10"
      href={href}
    >
      <div className="inline-flex rounded-full border border-white/10 bg-white/10 p-3 text-white/72">
        {icon}
      </div>
      <p className="mt-4 text-xs uppercase tracking-[0.24em] text-white/45">
        {label}
      </p>
      <h3 className="mt-2 text-lg text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-white/64">{copy}</p>
      <p className="mt-4 inline-flex items-center gap-2 text-sm text-white/72">
        <CheckCircle2 className="h-4 w-4" />
        Open context
      </p>
    </Link>
  );
}
