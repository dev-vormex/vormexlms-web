import Link from "next/link";
import {
  BookOpen,
  Clock3,
  FilePenLine,
  FileText,
  GraduationCap,
  Layers3,
  LockKeyhole,
  PlayCircle,
} from "lucide-react";

import { EnrollCourseButton } from "@/components/lms/enroll-course-button";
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
import type { LmsCourseDetailResponse, LmsCourseDetailModule } from "@/lib/lms-api";

type CourseDetailViewProps = {
  data: LmsCourseDetailResponse;
  userEmail: string | null;
};

export function CourseDetailView({ data, userEmail }: CourseDetailViewProps) {
  const { course, viewer } = data;
  const totalLessons = course.modules.reduce(
    (count, module) => count + module.lessons.length,
    0,
  );
  const completedLessons = course.modules.reduce(
    (count, module) =>
      count +
      module.lessons.filter((lesson) => lesson.progress?.isCompleted).length,
    0,
  );

  return (
    <LmsShell
      activeSection="courses"
      copy="Review the course arc, inspect module structure, check what is already accessible, and enroll before moving deeper into lessons."
      eyebrow="COURSE DETAIL"
      title={course.title}
      userEmail={userEmail}
      aside={
        <>
          <LmsPanel className="p-6 sm:p-7">
            <LmsSectionHeading
              eyebrow="Course Status"
              title="Learning state"
            />
            <div className="mt-6 space-y-4">
              <LmsMetaItem
                label="Instructor"
                value={
                  course.instructor?.fullName ??
                  course.instructor?.email ??
                  "Unknown"
                }
              />
              <LmsMetaItem
                label="Enrollment"
                value={
                  viewer.enrollment
                    ? `${Math.round(viewer.enrollment.progressPercent)}% complete`
                    : viewer.canEnroll
                      ? "Ready to enroll"
                      : "Preview only"
                }
              />
              <LmsMetaItem
                label="Lessons"
                value={`${completedLessons}/${totalLessons} accessible lessons tracked`}
              />
            </div>
          </LmsPanel>

          <LmsPanel className="p-6 sm:p-7">
            <LmsSectionHeading
              eyebrow="Quick Moves"
              title="Move through the path."
            />
            <div className="mt-6 flex flex-col gap-3">
              <LmsQuickLink
                href="/courses"
                label="Back to catalog"
                note="Return to the course listing."
              />
              <LmsQuickLink
                href={
                  course.modules[0]?.lessons[0]
                    ? `/lessons/${course.modules[0].lessons[0].id}`
                    : `/courses/${course.slug}`
                }
                label="Open first lesson"
                note="Jump into the earliest accessible lesson."
              />
              {viewer.canManage ? (
                <LmsQuickLink
                  href={`/manage/courses/${course.slug}`}
                  label="Open management"
                  note="Edit the course structure and publishing state."
                />
              ) : null}
            </div>
          </LmsPanel>
        </>
      }
    >
      <LmsPanel className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <LmsBadge>{course.level}</LmsBadge>
              <LmsBadge>{course.status}</LmsBadge>
              {viewer.enrollment ? <LmsBadge>{viewer.enrollment.status}</LmsBadge> : null}
            </div>

            <p className="mt-5 text-base leading-relaxed text-white/72">
              {course.description ?? course.shortDescription ?? "No course description is available yet."}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-white/56">
              <span className="inline-flex items-center gap-2">
                <GraduationCap className="h-4 w-4" />
                {course.instructor?.fullName ?? course.instructor?.email ?? "Instructor"}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock3 className="h-4 w-4" />
                {course.estimatedMinutes} min
              </span>
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                {totalLessons} lessons
              </span>
            </div>
          </div>

          <div className="w-full max-w-sm space-y-3 lg:w-[320px]">
            {viewer.canEnroll ? (
              <EnrollCourseButton courseId={course.id} />
            ) : viewer.enrollment ? (
              <div className="grid gap-3">
                <Button
                  asChild
                  className="h-12 w-full rounded-full bg-white px-6 text-slate-950 transition hover:bg-white/90"
                >
                  <Link
                    href={
                      course.modules[0]?.lessons[0]
                        ? `/lessons/${course.modules[0].lessons[0].id}`
                        : "/courses"
                    }
                  >
                    Continue learning
                  </Link>
                </Button>
                {viewer.canManage ? (
                  <Button
                    asChild
                    className="h-12 w-full rounded-full border border-white/10 bg-white/10 px-6 text-white transition hover:bg-white/16"
                    variant="ghost"
                  >
                    <Link href={`/manage/courses/${course.slug}`}>
                      Open management
                    </Link>
                  </Button>
                ) : null}
              </div>
            ) : viewer.canManage ? (
              <Button
                asChild
                className="h-12 w-full rounded-full bg-white px-6 text-slate-950 transition hover:bg-white/90"
              >
                <Link href={`/manage/courses/${course.slug}`}>Open management</Link>
              </Button>
            ) : (
              <div className="rounded-[1.35rem] border border-white/10 bg-slate-950/26 p-4 text-sm leading-relaxed text-white/68">
                This course is currently viewable in preview mode. Enrollments are
                closed, so only accessible preview lessons are shown below.
              </div>
            )}
          </div>
        </div>
      </LmsPanel>

      <LmsPanel className="p-6 sm:p-8">
        <LmsSectionHeading
          eyebrow="Module Outline"
          title="Course structure and lesson access"
        />
        <div className="mt-6 grid gap-5">
          {course.modules.length > 0 ? (
            course.modules.map((module) => (
              <ModuleCard
                key={module.id}
                module={module}
                viewerCanEnroll={viewer.canEnroll}
              />
            ))
          ) : (
            <LmsEmptyState
              body="This course does not have any published modules yet."
              icon={<Layers3 className="h-5 w-5" />}
              title="No modules yet"
            />
          )}
        </div>
      </LmsPanel>

      <LmsPanel className="p-6 sm:p-8">
        <LmsSectionHeading
          eyebrow="Assignments"
          title="Upcoming course work"
        />
        <div className="mt-6 grid gap-4">
          {course.assignments.length > 0 ? (
            course.assignments.map((assignment) => (
              <div
                className="rounded-[1.6rem] border border-white/10 bg-white/6 p-5"
                key={assignment.id}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <LmsBadge>{assignment.submissionType}</LmsBadge>
                      <LmsBadge>{assignment.isPublished ? "published" : "draft"}</LmsBadge>
                    </div>
                    <h3 className="mt-4 text-xl text-white">{assignment.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/66">
                      {assignment.instructions ??
                        "This assignment is attached to the course and is ready for draft or final submission."}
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
                      className="h-11 rounded-full bg-white px-5 text-slate-950 transition hover:bg-white/90 sm:col-span-2"
                    >
                      <Link href={`/assignments/${assignment.id}`}>
                        <FilePenLine className="mr-2 h-4 w-4" />
                        Open assignment
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <LmsEmptyState
              body="No assignments are attached to this course yet."
              icon={<FileText className="h-5 w-5" />}
              title="No assignments yet"
            />
          )}
        </div>
      </LmsPanel>
    </LmsShell>
  );
}

function ModuleCard({
  module,
  viewerCanEnroll,
}: {
  module: LmsCourseDetailModule;
  viewerCanEnroll: boolean;
}) {
  return (
    <div className="rounded-[1.7rem] border border-white/10 bg-white/6 p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <LmsBadge>Module {module.position}</LmsBadge>
            <LmsBadge>{module.isPublished ? "published" : "draft"}</LmsBadge>
          </div>
          <h3 className="mt-4 text-xl text-white">{module.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-white/66">
            {module.description ?? "No module description is available yet."}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[280px]">
          <LmsMetaItem
            label="Lessons"
            value={`${module.lessons.length}`}
          />
          <LmsMetaItem
            label="Drip"
            value={module.dripDays > 0 ? `${module.dripDays} day delay` : "Immediate"}
          />
        </div>
      </div>

      <div className="mt-5 grid gap-3">
        {module.lessons.length > 0 ? (
          module.lessons.map((lesson) => (
            <div
              className="rounded-[1.45rem] border border-white/10 bg-slate-950/28 p-4"
              key={lesson.id}
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <LmsBadge>{lesson.kind}</LmsBadge>
                    {lesson.isPreview ? <LmsBadge>preview</LmsBadge> : null}
                    {lesson.progress?.isCompleted ? <LmsBadge>completed</LmsBadge> : null}
                  </div>
                  <h4 className="mt-3 text-lg text-white">{lesson.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-white/64">
                    {lesson.summary ?? "This lesson is part of the current course flow."}
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <LmsMetaItem
                    label="Progress"
                    value={
                      lesson.progress
                        ? `${Math.round(lesson.progress.progressPercent)}%`
                        : viewerCanEnroll && !lesson.isPreview
                          ? "Enroll to access"
                          : "Open"
                    }
                  />
                  <Button
                    asChild
                    className="h-11 rounded-full bg-white px-5 text-slate-950 transition hover:bg-white/90"
                  >
                    <Link href={`/lessons/${lesson.id}`}>
                      {lesson.isPreview || lesson.progress ? (
                        <>
                          <PlayCircle className="mr-2 h-4 w-4" />
                          Open lesson
                        </>
                      ) : (
                        <>
                          <LockKeyhole className="mr-2 h-4 w-4" />
                          View lesson
                        </>
                      )}
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <LmsEmptyState
            body="No accessible lessons are visible in this module yet."
            icon={<BookOpen className="h-5 w-5" />}
            title="No visible lessons"
          />
        )}
      </div>
    </div>
  );
}
