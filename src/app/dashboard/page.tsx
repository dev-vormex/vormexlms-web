import { DashboardView } from "@/components/dashboard/dashboard-view";
import { requireAuthenticatedSession } from "@/lib/authenticated-session";
import { fetchLmsDashboard } from "@/lib/lms-api";

export const metadata = {
  title: "Vormex LMS | Dashboard",
  description:
    "Role-aware LMS dashboard for students, instructors, and admins.",
};

export default async function DashboardPage() {
  const { authProvider, session, user } =
    await requireAuthenticatedSession("/dashboard");
  const dashboardResult = await fetchLmsDashboard(session.access_token);

  return (
    <DashboardView
      authProvider={authProvider}
      dashboard={dashboardResult.data}
      dashboardError={dashboardResult.error}
      userEmail={user.email ?? null}
    />
  );
}
