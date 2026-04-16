import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  ChartColumnIncreasing,
  CircleAlert,
  Clock3,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LibraryBig,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";

import { AppShell } from "@/components/lms/learning-shell";
import { QuickRouteLink } from "@/components/ui/quick-route-link";
import type {
  AppRole,
  LmsAssignment,
  LmsCourse,
  LmsDashboardData,
  LmsEnrollment,
  LmsSubmission,
  ManagerDashboardData,
  StudentDashboardData,
} from "@/lib/lms-api";

type DashboardViewProps = {
  authProvider: string;
  dashboard: LmsDashboardData | null;
  dashboardError: string | null;
  userEmail: string | null;
};

export function DashboardView({
  authProvider,
  dashboard,
  dashboardError,
  userEmail,
}: DashboardViewProps) {
  const role = dashboard?.profile.role ?? null;
  const intro = getIntroContent(role);
  const identity = dashboard?.profile.fullName ?? userEmail ?? "Authenticated account";

  return (
    <AppShell
      activeSection="dashboard"
      userEmail={userEmail}
    >
      <div className="mx-auto w-full max-w-7xl">
        <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.38em] text-slate-500">
              {intro.eyebrow}
            </p>
            <h1
              className="mt-5 text-[clamp(3rem,6vw,5.4rem)] leading-[0.92] tracking-[-0.045em] text-slate-950"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {intro.title}
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {intro.copy}
            </p>
          </div>

          <div className="flex lg:justify-end">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs uppercase tracking-[0.28em] text-slate-600 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
              <Sparkles className="h-3.5 w-3.5" />
              {role ? `${formatRole(role)} Space` : "Authenticated Session"}
            </div>
          </div>
        </header>

        <section className="mt-10 grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,360px)]">
          <div className="space-y-6">
            <Panel className="overflow-hidden p-6 sm:p-8">
              <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-3 py-1.5 text-[11px] uppercase tracking-[0.28em] text-white/56">
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    {dashboard ? formatRole(dashboard.profile.role) : "Session"}
                  </div>
                  <h2 className="mt-5 text-2xl text-white sm:text-3xl">
                    {identity}
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/66 sm:text-base">
                    Signed in with {authProvider}. This dashboard now reads live LMS
                    data from the backend and routes each role to the right entry
                    surface.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <MiniStatus
                    label="Provider"
                    value={authProvider}
                  />
                  <MiniStatus
                    label="Onboarding"
                    value={
                      dashboard?.profile.onboardingComplete ? "Complete" : "In progress"
                    }
                  />
                </div>
              </div>

              {dashboard ? (
                isStudentDashboard(dashboard) ? (
                  <StudentStats stats={dashboard.stats} />
                ) : (
                  <ManagerStats stats={dashboard.stats} />
                )
              ) : (
                <div className="mt-8 rounded-[1.5rem] border border-amber-200 bg-amber-50/80 p-5 text-sm leading-relaxed text-slate-600">
                  The session is valid, but the LMS dashboard payload was not
                  available. The right-side panel includes the backend error so you can
                  continue debugging without losing the signed-in state.
                </div>
              )}
            </Panel>

            {dashboard ? (
              isStudentDashboard(dashboard) ? (
                <StudentSections dashboard={dashboard} />
              ) : (
                <ManagerSections dashboard={dashboard} />
              )
            ) : (
              <Panel className="p-6 sm:p-8">
                <SectionHeading
                  eyebrow="Fallback"
                  title="Session is active, LMS data is not."
                />
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  This usually means the backend route is unavailable or the user
                  profile has not been created yet in Supabase. Once the backend
                  returns `/api/v1/lms/dashboard`, this page will switch to the
                  student, instructor, or admin dashboard automatically.
                </p>
              </Panel>
            )}
          </div>

          <aside className="space-y-6">
            <Panel className="p-6 sm:p-7">
              <SectionHeading
                eyebrow="Session Status"
                title="Authenticated and routed."
              />

              <div className="mt-6 space-y-4">
                <MiniStatus
                  label="Email"
                  value={userEmail ?? "Unknown"}
                />
                <MiniStatus
                  label="Role"
                  value={role ? formatRole(role) : "Pending"}
                />
                <MiniStatus
                  label="Phase"
                  value="Phase 6 management workspace"
                />
              </div>
            </Panel>

            <Panel className="p-6 sm:p-7">
              <SectionHeading
                eyebrow="Quick Moves"
                title="Stay inside one flow."
              />
              <div className="mt-6 flex flex-col gap-3">
                <QuickLink
                  href="/courses"
                  label="Open My learnings"
                  note="Move from the dashboard into your learning space."
                />
                {dashboard?.profile.role === "admin" ||
                dashboard?.profile.role === "instructor" ? (
                  <QuickLink
                    href="/manage"
                    label="Open management"
                    note="Move into the instructor or admin workspace."
                  />
                ) : null}
                <QuickLink
                  href={dashboard?.profile.role === "student" ? "#recent-courses" : "#recent-courses"}
                  label="Jump to live data"
                  note="Scroll to the role-specific dashboard content."
                />
                <QuickLink
                  href={dashboard?.profile.role === "student" ? "#upcoming-work" : "#publishing-notes"}
                  label="See the next section"
                  note="Continue into the most relevant workflow block."
                />
              </div>
            </Panel>

            {dashboardError ? (
              <Panel className="border-amber-200 bg-amber-50/80 p-6 sm:p-7">
                <div className="flex items-start gap-3">
                  <div className="rounded-full border border-amber-200 bg-amber-100/70 p-2 text-amber-700">
                    <CircleAlert className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-amber-700">
                      Backend Notice
                    </p>
                    <h2 className="mt-2 text-lg text-slate-950">Dashboard data issue</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {dashboardError}
                    </p>
                  </div>
                </div>
              </Panel>
            ) : null}
          </aside>
        </section>
      </div>
    </AppShell>
  );
}

function StudentSections({ dashboard }: { dashboard: StudentDashboardData }) {
  return (
    <>
      <Panel
        className="p-6 sm:p-8"
        id="recent-courses"
      >
        <SectionHeading
          eyebrow="Continue Learning"
          title="Your latest course activity"
        />

        <div className="mt-6 grid gap-4">
          {dashboard.recentCourses.length > 0 ? (
            dashboard.recentCourses.map((course) => (
              <StudentCourseCard
                course={course}
                key={course.id}
              />
            ))
          ) : (
            <EmptyState
              body="No enrollments are visible yet. Once you enroll in a published course, it will appear here with live progress."
              icon={<LibraryBig className="h-5 w-5" />}
              title="No active courses yet"
            />
          )}
        </div>
      </Panel>

      <Panel
        className="p-6 sm:p-8"
        id="upcoming-work"
      >
        <SectionHeading
          eyebrow="Assignment Queue"
          title="Upcoming work from enrolled learning paths"
        />

        <div className="mt-6 grid gap-4">
          {dashboard.upcomingAssignments.length > 0 ? (
            dashboard.upcomingAssignments.map((assignment) => (
              <AssignmentCard
                assignment={assignment}
                key={assignment.id}
              />
            ))
          ) : (
            <EmptyState
              body="Published assignments will appear here once the backend finds them for your accessible courses."
              icon={<FileText className="h-5 w-5" />}
              title="No upcoming assignments"
            />
          )}
        </div>
      </Panel>
    </>
  );
}

function ManagerSections({ dashboard }: { dashboard: ManagerDashboardData }) {
  const roleLabel =
    dashboard.profile.role === "admin" ? "Platform Oversight" : "Teaching Activity";

  return (
    <>
      <Panel
        className="p-6 sm:p-8"
        id="recent-courses"
      >
        <SectionHeading
          eyebrow={roleLabel}
          title="Recent course activity"
        />

        <div className="mt-6 grid gap-4">
          {dashboard.recentCourses.length > 0 ? (
            dashboard.recentCourses.map((course) => (
              <ManagerCourseCard
                course={course}
                key={course.id}
              />
            ))
          ) : (
            <EmptyState
              body="Once courses are created in the LMS, they will appear here with status, level, and publishing metadata."
              icon={
                dashboard.profile.role === "admin" ? (
                  <ShieldCheck className="h-5 w-5" />
                ) : (
                  <GraduationCap className="h-5 w-5" />
                )
              }
              title="No managed courses yet"
            />
          )}
        </div>
      </Panel>

      <Panel
        className="p-6 sm:p-8"
        id="publishing-notes"
      >
        <SectionHeading
          eyebrow="Operational Notes"
          title="What this dashboard now unlocks"
        />

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <FeatureNote
            body="Role-aware entry is complete. Students, instructors, and admins now land in distinct dashboard surfaces from the same route."
            title="Phase 3 completed"
          />
          <FeatureNote
            body="Course pages, lesson playback, and management forms can now be built against live backend responses instead of placeholders."
            title="Phase 4 completed"
          />
          <FeatureNote
            body="Students can now persist lesson progress, save assignment drafts, and submit work from the frontend flow."
            title="Phase 5 completed"
          />
          <FeatureNote
            body="Instructors and admins now have a dedicated workspace for course settings, content structure, assignment setup, and oversight."
            title="Phase 6 completed"
          />
        </div>
      </Panel>
    </>
  );
}

function StudentStats({ stats }: { stats: StudentDashboardData["stats"] }) {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-3">
      <MetricCard
        icon={<BookOpen className="h-5 w-5" />}
        label="Active Enrollments"
        value={stats.activeEnrollments}
      />
      <MetricCard
        icon={<BadgeCheck className="h-5 w-5" />}
        label="Completed Lessons"
        value={stats.completedLessons}
      />
      <MetricCard
        icon={<FileText className="h-5 w-5" />}
        label="Submitted Work"
        value={stats.submittedAssignments}
      />
    </div>
  );
}

function ManagerStats({ stats }: { stats: ManagerDashboardData["stats"] }) {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        icon={<LibraryBig className="h-5 w-5" />}
        label="Managed Courses"
        value={stats.managedCourses}
      />
      <MetricCard
        icon={<Sparkles className="h-5 w-5" />}
        label="Published Courses"
        value={stats.publishedCourses}
      />
      <MetricCard
        icon={<GraduationCap className="h-5 w-5" />}
        label="Total Enrollments"
        value={stats.totalEnrollments}
      />
      <MetricCard
        icon={<ChartColumnIncreasing className="h-5 w-5" />}
        label="Pending Reviews"
        value={stats.pendingReviews}
      />
    </div>
  );
}

function StudentCourseCard({
  course,
}: {
  course: LmsCourse & { enrollment: LmsEnrollment };
}) {
  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round(course.enrollment.progressPercent)),
  );

  return (
    <div className="rounded-[1.65rem] border border-slate-200 bg-slate-50/90 p-5">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{course.level}</Badge>
            <Badge>{course.enrollment.status}</Badge>
          </div>
          <h3 className="mt-4 text-xl text-slate-950">{course.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {course.shortDescription ??
              "This course is enrolled and ready to continue from your dashboard."}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[260px]">
          <MiniStatus
            label="Progress"
            value={`${progressPercent}%`}
          />
          <MiniStatus
            label="Minutes"
            value={`${course.estimatedMinutes} min`}
          />
        </div>
      </div>

      <div className="mt-5">
        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-sky-400 to-amber-400"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
          <span>Last accessed {formatDateTime(course.enrollment.lastAccessedAt)}</span>
          <Link
            className="inline-flex items-center gap-1 text-slate-950 transition hover:text-cyan-700"
            href={`/courses/${course.slug}`}
          >
            <Clock3 className="h-3.5 w-3.5" />
            Continue course
          </Link>
        </div>
      </div>
    </div>
  );
}

function AssignmentCard({
  assignment,
}: {
  assignment: LmsAssignment & {
    course: LmsCourse | null;
    submission: LmsSubmission | null;
  };
}) {
  return (
    <div className="rounded-[1.65rem] border border-slate-200 bg-slate-50/90 p-5">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{assignment.submissionType}</Badge>
            <Badge>{assignment.isPublished ? "published" : "draft"}</Badge>
          </div>
          <h3 className="mt-4 text-xl text-slate-950">{assignment.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {assignment.course?.title ??
              "This assignment belongs to an accessible course in your LMS workspace."}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[280px]">
          <MiniStatus
            label="Due"
            value={formatDateTime(assignment.dueAt)}
          />
          <MiniStatus
            label="Submission"
            value={assignment.submission?.status ?? "Not started"}
          />
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <Link
          className="inline-flex items-center gap-2 text-sm text-slate-950 transition hover:text-cyan-700"
          href={`/assignments/${assignment.id}`}
        >
          <ArrowUpRight className="h-4 w-4" />
          Open assignment
        </Link>
      </div>
    </div>
  );
}

function ManagerCourseCard({ course }: { course: LmsCourse }) {
  return (
    <div className="rounded-[1.65rem] border border-slate-200 bg-slate-50/90 p-5">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{course.status}</Badge>
            <Badge>{course.level}</Badge>
          </div>
          <h3 className="mt-4 text-xl text-slate-950">{course.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {course.shortDescription ??
              "This managed course is available in your LMS control surface."}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[280px]">
          <MiniStatus
            label="Updated"
            value={formatDateTime(course.updatedAt)}
          />
          <MiniStatus
            label="Published"
            value={formatDateTime(course.publishedAt)}
          />
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <Link
          className="inline-flex items-center gap-2 text-sm text-slate-950 transition hover:text-cyan-700"
          href={`/manage/courses/${course.slug}`}
        >
          <ArrowUpRight className="h-4 w-4" />
          Manage course
        </Link>
      </div>
    </div>
  );
}

function Panel({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      className={`rounded-[2rem] border border-slate-200/80 bg-white/88 shadow-[0_24px_70px_rgba(15,23,42,0.08)] backdrop-blur ${className ?? ""}`}
      id={id}
    >
      {children}
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <>
      <p className="text-xs uppercase tracking-[0.32em] text-slate-500">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-2xl text-slate-950 sm:text-3xl">{title}</h2>
    </>
  );
}

function MetricCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-[1.55rem] border border-slate-200 bg-slate-50 p-5">
      <div className="inline-flex rounded-full border border-slate-200 bg-white p-3 text-slate-600">
        {icon}
      </div>
      <p className="mt-4 text-xs uppercase tracking-[0.24em] text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-3xl text-slate-950">{value}</p>
    </div>
  );
}

function MiniStatus({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.35rem] border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">{value}</p>
    </div>
  );
}

function FeatureNote({ body, title }: { body: string; title: string }) {
  return (
    <div className="rounded-[1.55rem] border border-slate-200 bg-slate-50 p-5">
      <p className="text-lg text-slate-950">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
    </div>
  );
}

function EmptyState({
  body,
  icon,
  title,
}: {
  body: string;
  icon: ReactNode;
  title: string;
}) {
  return (
    <div className="rounded-[1.65rem] border border-dashed border-slate-300 bg-slate-50/90 p-6">
      <div className="inline-flex rounded-full border border-slate-200 bg-white p-3 text-slate-600">
        {icon}
      </div>
      <h3 className="mt-4 text-xl text-slate-950">{title}</h3>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
        {body}
      </p>
    </div>
  );
}

function QuickLink({
  href,
  label,
  note,
}: {
  href: string;
  label: string;
  note: string;
}) {
  return (
    <QuickRouteLink
      className="h-auto justify-between rounded-[1.35rem] border border-slate-200 bg-slate-50 px-4 py-3 text-left text-slate-900 transition hover:bg-slate-100"
      href={href}
      label={label}
      note={note}
      pendingNote="Opening the next page now."
    />
  );
}

function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-[11px] uppercase tracking-[0.24em] text-slate-600">
      {children}
    </span>
  );
}

function getIntroContent(role: AppRole | null) {
  if (role === "student") {
    return {
      eyebrow: "STUDENT ENTRY",
      title: "Pick up your learning flow.",
      copy:
        "Your dashboard now opens as a student workspace with live course, progress, and assignment signals from the LMS backend.",
    };
  }

  if (role === "instructor") {
    return {
      eyebrow: "INSTRUCTOR ENTRY",
      title: "Shape the courses you teach.",
      copy:
        "The dashboard now pivots into teaching operations, showing managed course inventory, publishing state, and learner workload from the LMS backend.",
    };
  }

  if (role === "admin") {
    return {
      eyebrow: "ADMIN ENTRY",
      title: "Oversee the whole learning system.",
      copy:
        "Admins now land in an oversight surface instead of the generic auth placeholder, with a system-wide view into publishing and review activity.",
    };
  }

  return {
    eyebrow: "AUTHENTICATED ENTRY",
    title: "Your session is live.",
    copy:
      "The dashboard route is ready, but the LMS payload still needs to arrive before the role-specific workspace can render.",
  };
}

function isStudentDashboard(
  dashboard: LmsDashboardData,
): dashboard is StudentDashboardData {
  return dashboard.profile.role === "student";
}

function formatRole(role: AppRole) {
  switch (role) {
    case "admin":
      return "Admin";
    case "instructor":
      return "Instructor";
    default:
      return "Student";
  }
}

function formatDateTime(value: string | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
