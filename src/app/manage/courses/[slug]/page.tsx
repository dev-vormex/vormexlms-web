import { notFound, redirect } from "next/navigation";

import { CourseManagementView } from "@/components/lms/course-management-view";
import { requireAuthenticatedSession } from "@/lib/authenticated-session";
import { fetchLmsCourseDetail } from "@/lib/lms-api";

export const metadata = {
  title: "Vormex LMS | Manage Course",
  description: "Edit course structure, lessons, and assignments.",
};

export default async function ManageCoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const nextPath = `/manage/courses/${slug}`;
  const { session, user } = await requireAuthenticatedSession(nextPath);
  const courseResult = await fetchLmsCourseDetail(session.access_token, slug);

  if (courseResult.status === 401) {
    redirect(`/auth?next=${encodeURIComponent(nextPath)}`);
  }

  if (courseResult.status === 404 || !courseResult.data) {
    notFound();
  }

  if (!courseResult.data.viewer.canManage) {
    redirect(`/courses/${slug}`);
  }

  return (
    <CourseManagementView
      data={courseResult.data}
      userEmail={user.email ?? null}
    />
  );
}
