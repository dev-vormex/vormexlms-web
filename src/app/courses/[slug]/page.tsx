import { notFound, redirect } from "next/navigation";

import { CourseCatalogView } from "@/components/lms/course-catalog-view";
import { CourseDetailView } from "@/components/lms/course-detail-view";
import { requireAuthenticatedSession } from "@/lib/authenticated-session";
import { fetchLmsCourseDetail } from "@/lib/lms-api";
import { mockProfessionalPythonCourse } from "@/lib/mock-professional-python";

export const metadata = {
  title: "Vormex LMS | Course",
  description: "Course overview, modules, lessons, and enrollment.",
};

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const nextPath = `/courses/${slug}`;
  const { session, user } = await requireAuthenticatedSession(nextPath);

  if (slug === "professional-python") {
    redirect("/courses/python");
  }

  if (slug === mockProfessionalPythonCourse.slug) {
    return (
      <CourseCatalogView
        userEmail={user.email ?? null}
      />
    );
  }

  const result = await fetchLmsCourseDetail(session.access_token, slug);

  if (result.status === 401) {
    redirect(`/auth?next=${encodeURIComponent(nextPath)}`);
  }

  if (result.status === 404 || !result.data) {
    notFound();
  }

  return (
    <CourseDetailView
      data={result.data}
      userEmail={user.email ?? null}
    />
  );
}
