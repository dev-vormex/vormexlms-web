import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  ChartColumnIncreasing,
  GraduationCap,
  LibraryBig,
  UserRound,
} from "lucide-react";

import { CourseEditorForm } from "@/components/lms/course-editor-form";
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
  LmsCourseListItem,
  LmsProfile,
  ManagerDashboardData,
} from "@/lib/lms-api";

type ManagementOverviewViewProps = {
  dashboard: ManagerDashboardData;
  profiles: LmsProfile[];
  profilesError: string | null;
  teachingCourses: LmsCourseListItem[];
  teachingError: string | null;
  userEmail: string | null;
};

export function ManagementOverviewView({
  dashboard,
  profiles,
  profilesError,
  teachingCourses,
  teachingError,
  userEmail,
}: ManagementOverviewViewProps) {
  const isAdmin = dashboard.profile.role === "admin";

  return (
    <LmsShell
      activeSection="manage"
      copy="Create courses, publish structure, and keep the operational view visible from one management workspace."
      eyebrow="MANAGEMENT OVERVIEW"
      title={isAdmin ? "Oversee the platform." : "Shape the teaching path."}
      userEmail={userEmail}
      aside={
        <>
          <LmsPanel className="p-6 sm:p-7">
            <LmsSectionHeading
              eyebrow="Workspace Metrics"
              title="Current management state"
            />
            <div className="mt-6 space-y-4">
              <LmsMetaItem
                label="Managed courses"
                value={`${dashboard.stats.managedCourses}`}
              />
              <LmsMetaItem
                label="Published"
                value={`${dashboard.stats.publishedCourses}`}
              />
              <LmsMetaItem
                label="Enrollments"
                value={`${dashboard.stats.totalEnrollments}`}
              />
              <LmsMetaItem
                label="Pending reviews"
                value={`${dashboard.stats.pendingReviews}`}
              />
            </div>
          </LmsPanel>

          <LmsPanel className="p-6 sm:p-7">
            <LmsSectionHeading
              eyebrow="Quick Moves"
              title="Stay inside one loop."
            />
            <div className="mt-6 flex flex-col gap-3">
              <LmsQuickLink
                href="/dashboard"
                label="Return to dashboard"
                note="Move back to the role-aware summary."
              />
              <LmsQuickLink
                href={teachingCourses[0] ? `/manage/courses/${teachingCourses[0].slug}` : "#managed-courses"}
                label="Open first course"
                note="Jump into the first editable course workspace."
              />
              <LmsQuickLink
                href="/courses"
                label="See learner view"
                note="Open the public course surfaces."
              />
            </div>
          </LmsPanel>

          {teachingError ? (
            <LmsPanel className="border-amber-300/20 bg-amber-50/6 p-6 sm:p-7">
              <LmsSectionHeading
                eyebrow="Backend Notice"
                title="Course management data is partial."
              />
              <p className="mt-4 text-sm leading-relaxed text-white/72">
                {teachingError}
              </p>
            </LmsPanel>
          ) : null}
        </>
      }
    >
      <LmsPanel className="p-6 sm:p-8">
        <LmsSectionHeading
          eyebrow="New Course"
          title="Create the next learning path"
        />
        <div className="mt-6">
          <CourseEditorForm
            managerRole={dashboard.profile.role}
            mode="create"
          />
        </div>
      </LmsPanel>

      <LmsPanel
        className="p-6 sm:p-8"
        id="managed-courses"
      >
        <LmsSectionHeading
          eyebrow={isAdmin ? "Platform Courses" : "Teaching Courses"}
          title="Editable course workspaces"
        />
        <div className="mt-6 grid gap-4">
          {teachingCourses.length > 0 ? (
            teachingCourses.map((course) => (
              <div
                className="rounded-[1.7rem] border border-white/10 bg-white/6 p-5"
                key={course.id}
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <LmsBadge>{course.status}</LmsBadge>
                      <LmsBadge>{course.level}</LmsBadge>
                    </div>
                    <h3 className="mt-4 text-xl text-white">{course.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/66">
                      {course.shortDescription ??
                        "This course can be edited from the management workspace."}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-white/56">
                      <span className="inline-flex items-center gap-2">
                        <GraduationCap className="h-4 w-4" />
                        {course.instructor?.fullName ??
                          course.instructor?.email ??
                          "Instructor"}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        {course.estimatedMinutes} min
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[320px]">
                    <LmsMetaItem
                      label="Enrollment"
                      value={course.enrollmentOpen ? "Open" : "Closed"}
                    />
                    <LmsMetaItem
                      label="Updated"
                      value={formatLmsDateTime(course.updatedAt)}
                    />
                    <Button
                      asChild
                      className="h-11 rounded-full bg-white px-5 text-slate-950 transition hover:bg-white/90"
                    >
                      <Link href={`/manage/courses/${course.slug}`}>
                        <ChartColumnIncreasing className="mr-2 h-4 w-4" />
                        Manage course
                      </Link>
                    </Button>
                    <Button
                      asChild
                      className="h-11 rounded-full border border-white/10 bg-white/10 px-5 text-white transition hover:bg-white/16"
                      variant="ghost"
                    >
                      <Link href={`/courses/${course.slug}`}>
                        <ArrowUpRight className="mr-2 h-4 w-4" />
                        Open learner view
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <LmsEmptyState
              body="Create the first course above and it will appear here as an editable workspace."
              icon={<LibraryBig className="h-5 w-5" />}
              title="No managed courses yet"
            />
          )}
        </div>
      </LmsPanel>

      {isAdmin ? (
        <LmsPanel className="p-6 sm:p-8">
          <LmsSectionHeading
            eyebrow="User Oversight"
            title="Recently active profiles"
          />
          <div className="mt-6 grid gap-4">
            {profiles.length > 0 ? (
              profiles.map((profile) => (
                <div
                  className="rounded-[1.55rem] border border-white/10 bg-slate-950/28 p-5"
                  key={profile.id}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <LmsBadge>{profile.role}</LmsBadge>
                        {profile.onboardingComplete ? <LmsBadge>onboarded</LmsBadge> : null}
                      </div>
                      <h3 className="mt-4 text-lg text-white">
                        {profile.fullName ?? profile.email ?? "Unnamed profile"}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-white/62">
                        {profile.email ?? "No email is attached to this profile."}
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[300px]">
                      <LmsMetaItem
                        label="Created"
                        value={formatLmsDateTime(profile.createdAt)}
                      />
                      <LmsMetaItem
                        label="Updated"
                        value={formatLmsDateTime(profile.updatedAt)}
                      />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <LmsEmptyState
                body={profilesError ?? "Profiles will appear here when the admin oversight endpoint returns data."}
                icon={<UserRound className="h-5 w-5" />}
                title="No user profiles available"
              />
            )}
          </div>
        </LmsPanel>
      ) : null}
    </LmsShell>
  );
}
