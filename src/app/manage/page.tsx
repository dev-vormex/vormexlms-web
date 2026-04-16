import { redirect } from "next/navigation";

import { ManagementOverviewView } from "@/components/lms/management-overview-view";
import { requireAuthenticatedSession } from "@/lib/authenticated-session";
import {
  fetchLmsCourses,
  fetchLmsDashboard,
  fetchLmsProfiles,
  type ManagerDashboardData,
} from "@/lib/lms-api";

export const metadata = {
  title: "Vormex LMS | Manage",
  description: "Instructor and admin workspace for LMS course operations.",
};

export default async function ManagePage() {
  const nextPath = "/manage";
  const { session, user } = await requireAuthenticatedSession(nextPath);
  const dashboardResult = await fetchLmsDashboard(session.access_token);

  if (dashboardResult.status === 401) {
    redirect(`/auth?next=${encodeURIComponent(nextPath)}`);
  }

  if (!dashboardResult.data || dashboardResult.data.profile.role === "student") {
    redirect("/dashboard");
  }

  const managerDashboard = dashboardResult.data as ManagerDashboardData;

  const [teachingResult, profileResult] = await Promise.all([
    fetchLmsCourses(session.access_token, "teaching"),
    managerDashboard.profile.role === "admin"
      ? fetchLmsProfiles(session.access_token, { limit: 8 })
      : Promise.resolve(null),
  ]);

  if (teachingResult.status === 401 || profileResult?.status === 401) {
    redirect(`/auth?next=${encodeURIComponent(nextPath)}`);
  }

  if (teachingResult.status === 403) {
    redirect("/dashboard");
  }

  return (
    <ManagementOverviewView
      dashboard={managerDashboard}
      profiles={profileResult?.data?.profiles ?? []}
      profilesError={profileResult?.error ?? null}
      teachingCourses={teachingResult.data?.courses ?? []}
      teachingError={teachingResult.error}
      userEmail={user.email ?? null}
    />
  );
}
