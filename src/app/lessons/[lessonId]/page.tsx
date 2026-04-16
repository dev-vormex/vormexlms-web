import { notFound, redirect } from "next/navigation";

import { LessonView } from "@/components/lms/lesson-view";
import { PythonLessonPlayer } from "@/components/lms/python-lesson-player";
import { requireAuthenticatedSession } from "@/lib/authenticated-session";
import { fetchLmsCourseDetail, fetchLmsLessonDetail } from "@/lib/lms-api";
import {
  getMockTopicById,
  type TopicSectionKind,
} from "@/lib/mock-professional-python";

export const metadata = {
  title: "Vormex LMS | Lesson",
  description: "Lesson content and module context inside the LMS learning flow.",
};

const topicSectionKinds = new Set<TopicSectionKind>([
  "class",
  "slides",
  "reading",
  "quiz-a",
  "quiz-b",
  "mcq",
  "coding",
  "daily-quiz",
]);

function resolveInitialSection(
  value: string | string[] | undefined,
): TopicSectionKind | undefined {
  const section = Array.isArray(value) ? value[0] : value;

  if (!section || !topicSectionKinds.has(section as TopicSectionKind)) {
    return undefined;
  }

  return section as TopicSectionKind;
}

export default async function LessonDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<{ section?: string | string[] }>;
}) {
  const { lessonId } = await params;
  const { section } = await searchParams;
  const initialSection = resolveInitialSection(section);
  const nextPath = initialSection
    ? `/lessons/${lessonId}?section=${initialSection}`
    : `/lessons/${lessonId}`;
  const { session, user } = await requireAuthenticatedSession(nextPath);
  const mockLesson = getMockTopicById(lessonId);

  if (mockLesson) {
    return (
      <PythonLessonPlayer
        initialSection={initialSection}
        module={mockLesson.module}
        topic={mockLesson.topic}
        userEmail={user.email ?? null}
      />
    );
  }

  const lessonResult = await fetchLmsLessonDetail(session.access_token, lessonId);

  if (lessonResult.status === 401) {
    redirect(`/auth?next=${encodeURIComponent(nextPath)}`);
  }

  if (lessonResult.status === 404 || !lessonResult.data) {
    notFound();
  }

  const courseRequest = fetchLmsCourseDetail(
    session.access_token,
    lessonResult.data.course.slug,
  );

  return (
    <LessonView
      courseRequest={courseRequest}
      lessonData={lessonResult.data}
      userEmail={user.email ?? null}
    />
  );
}
