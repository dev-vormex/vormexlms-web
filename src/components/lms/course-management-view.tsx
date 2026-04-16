import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  ChartColumnIncreasing,
  FileText,
  Layers3,
  PlayCircle,
  ShieldCheck,
} from "lucide-react";

import { AssignmentEditorForm } from "@/components/lms/assignment-editor-form";
import { CourseEditorForm } from "@/components/lms/course-editor-form";
import { LessonEditorForm } from "@/components/lms/lesson-editor-form";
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
import { ModuleEditorForm } from "@/components/lms/module-editor-form";
import { Button } from "@/components/ui/button";
import type { LmsCourseDetailResponse } from "@/lib/lms-api";

type CourseManagementViewProps = {
  data: LmsCourseDetailResponse;
  userEmail: string | null;
};

export function CourseManagementView({
  data,
  userEmail,
}: CourseManagementViewProps) {
  const { course, viewer } = data;
  const managerRole = viewer.role === "admin" ? "admin" : "instructor";
  const totalLessons = course.modules.reduce(
    (count, module) => count + module.lessons.length,
    0,
  );

  return (
    <LmsShell
      activeSection="manage"
      copy="Shape the learning structure, publish content, and keep the learner-facing route one click away while editing."
      eyebrow="COURSE MANAGEMENT"
      title={course.title}
      userEmail={userEmail}
      aside={
        <>
          <LmsPanel className="p-6 sm:p-7">
            <LmsSectionHeading
              eyebrow="Course State"
              title="Operational summary"
            />
            <div className="mt-6 space-y-4">
              <LmsMetaItem
                label="Status"
                value={course.status}
              />
              <LmsMetaItem
                label="Modules"
                value={`${course.modules.length}`}
              />
              <LmsMetaItem
                label="Lessons"
                value={`${totalLessons}`}
              />
              <LmsMetaItem
                label="Assignments"
                value={`${course.assignments.length}`}
              />
            </div>
          </LmsPanel>

          <LmsPanel className="p-6 sm:p-7">
            <LmsSectionHeading
              eyebrow="Quick Moves"
              title="Move between views."
            />
            <div className="mt-6 flex flex-col gap-3">
              <LmsQuickLink
                href="/manage"
                label="Back to management"
                note="Return to the broader oversight workspace."
              />
              <LmsQuickLink
                href={`/courses/${course.slug}`}
                label="Open learner view"
                note="Check the public course surface."
              />
              <LmsQuickLink
                href="/dashboard"
                label="Open dashboard"
                note="Return to the role-aware dashboard."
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
              <LmsBadge>{course.status}</LmsBadge>
              <LmsBadge>{course.level}</LmsBadge>
              <LmsBadge>{course.enrollmentOpen ? "enrollment open" : "enrollment closed"}</LmsBadge>
            </div>

            <p className="mt-5 text-base leading-relaxed text-white/72">
              {course.description ??
                course.shortDescription ??
                "Configure the course below and keep the structure visible as you publish."}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-white/56">
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                {course.estimatedMinutes} min
              </span>
              <span className="inline-flex items-center gap-2">
                <Layers3 className="h-4 w-4" />
                {course.modules.length} modules
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" />
                Updated {formatLmsDateTime(course.updatedAt)}
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[320px]">
            <Button
              asChild
              className="h-11 rounded-full bg-white px-5 text-slate-950 transition hover:bg-white/90"
            >
              <Link href={`/courses/${course.slug}`}>
                <ArrowUpRight className="mr-2 h-4 w-4" />
                Learner view
              </Link>
            </Button>
            <Button
              asChild
              className="h-11 rounded-full border border-white/10 bg-white/10 px-5 text-white transition hover:bg-white/16"
              variant="ghost"
            >
              <Link href="/manage">
                <ChartColumnIncreasing className="mr-2 h-4 w-4" />
                Management overview
              </Link>
            </Button>
          </div>
        </div>
      </LmsPanel>

      <LmsPanel className="p-6 sm:p-8">
        <LmsSectionHeading
          eyebrow="Course Settings"
          title="Edit top-level course details"
        />
        <div className="mt-6">
          <CourseEditorForm
            course={course}
            managerRole={managerRole}
            mode="update"
          />
        </div>
      </LmsPanel>

      <LmsPanel className="p-6 sm:p-8">
        <LmsSectionHeading
          eyebrow="Modules"
          title="Structure the course path"
        />
        <div className="mt-6 grid gap-6">
          <ModuleEditorForm
            courseId={course.id}
            defaultExpanded={course.modules.length === 0}
            mode="create"
            nextPosition={course.modules.length + 1}
          />

          {course.modules.length > 0 ? (
            course.modules.map((module) => (
              <div
                className="rounded-[1.8rem] border border-white/10 bg-white/6 p-5"
                key={module.id}
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <LmsBadge>{`Module ${module.position}`}</LmsBadge>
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
                      value={module.dripDays > 0 ? `${module.dripDays} days` : "Immediate"}
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <ModuleEditorForm
                    mode="update"
                    module={module}
                  />
                </div>

                <div className="mt-6 grid gap-4">
                  {module.lessons.length > 0 ? (
                    module.lessons.map((lesson) => (
                      <div
                        className="rounded-[1.55rem] border border-white/10 bg-slate-950/28 p-5"
                        key={lesson.id}
                      >
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                          <div className="max-w-2xl">
                            <div className="flex flex-wrap items-center gap-2">
                              <LmsBadge>{lesson.kind}</LmsBadge>
                              {lesson.isPreview ? <LmsBadge>preview</LmsBadge> : null}
                              <LmsBadge>{lesson.isPublished ? "published" : "draft"}</LmsBadge>
                            </div>
                            <h4 className="mt-4 text-lg text-white">{lesson.title}</h4>
                            <p className="mt-2 text-sm leading-relaxed text-white/64">
                              {lesson.summary ?? "No lesson summary is available yet."}
                            </p>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[280px]">
                            <LmsMetaItem
                              label="Position"
                              value={`${lesson.position}`}
                            />
                            <LmsMetaItem
                              label="Duration"
                              value={`${lesson.durationMinutes} min`}
                            />
                            <Button
                              asChild
                              className="h-11 rounded-full border border-white/10 bg-white/10 px-5 text-white transition hover:bg-white/16 sm:col-span-2"
                              variant="ghost"
                            >
                              <Link href={`/lessons/${lesson.id}`}>
                                <PlayCircle className="mr-2 h-4 w-4" />
                                Open learner view
                              </Link>
                            </Button>
                          </div>
                        </div>

                        <div className="mt-5">
                          <LessonEditorForm
                            lesson={lesson}
                            mode="update"
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <LmsEmptyState
                      body="Create the first lesson for this module below."
                      icon={<FileText className="h-5 w-5" />}
                      title="No lessons yet"
                    />
                  )}

                  <LessonEditorForm
                    defaultExpanded={module.lessons.length === 0}
                    mode="create"
                    moduleId={module.id}
                    nextPosition={module.lessons.length + 1}
                  />
                </div>
              </div>
            ))
          ) : (
            <LmsEmptyState
              body="Start by creating a module. Lessons can be added immediately after that."
              icon={<Layers3 className="h-5 w-5" />}
              title="No modules yet"
            />
          )}
        </div>
      </LmsPanel>

      <LmsPanel className="p-6 sm:p-8">
        <LmsSectionHeading
          eyebrow="Assignments"
          title="Attach and update course work"
        />
        <div className="mt-6 grid gap-6">
          <AssignmentEditorForm
            courseId={course.id}
            defaultExpanded={course.assignments.length === 0}
            mode="create"
            modules={course.modules}
          />

          {course.assignments.length > 0 ? (
            course.assignments.map((assignment) => (
              <div
                className="rounded-[1.65rem] border border-white/10 bg-white/6 p-5"
                key={assignment.id}
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <LmsBadge>{assignment.submissionType}</LmsBadge>
                      <LmsBadge>{assignment.isPublished ? "published" : "draft"}</LmsBadge>
                    </div>
                    <h3 className="mt-4 text-xl text-white">{assignment.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/66">
                      {assignment.instructions ??
                        "No assignment instructions are available yet."}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[280px]">
                    <LmsMetaItem
                      label="Points"
                      value={`${assignment.pointsPossible}`}
                    />
                    <LmsMetaItem
                      label="Due"
                      value={formatLmsDateTime(assignment.dueAt)}
                    />
                    <Button
                      asChild
                      className="h-11 rounded-full border border-white/10 bg-white/10 px-5 text-white transition hover:bg-white/16 sm:col-span-2"
                      variant="ghost"
                    >
                      <Link href={`/assignments/${assignment.id}`}>
                        <ArrowUpRight className="mr-2 h-4 w-4" />
                        Open assignment view
                      </Link>
                    </Button>
                  </div>
                </div>

                <div className="mt-5">
                  <AssignmentEditorForm
                    assignment={assignment}
                    courseId={course.id}
                    mode="update"
                    modules={course.modules}
                  />
                </div>
              </div>
            ))
          ) : (
            <LmsEmptyState
              body="Create the first assignment above to add graded or submitable work to this course."
              icon={<FileText className="h-5 w-5" />}
              title="No assignments yet"
            />
          )}
        </div>
      </LmsPanel>
    </LmsShell>
  );
}
