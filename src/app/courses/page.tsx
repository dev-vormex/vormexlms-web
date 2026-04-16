import { CourseSelectionView } from "@/components/lms/course-selection-view";
import { requireAuthenticatedSession } from "@/lib/authenticated-session";

export const metadata = {
  title: "Vormex LMS | My Learnings",
  description: "Your LMS learning space.",
};

export default async function CoursesPage() {
  const { user } = await requireAuthenticatedSession("/courses");

  return (
    <CourseSelectionView
      userEmail={user.email ?? null}
    />
  );
}
