import { notFound, redirect } from "next/navigation";

import { AssignmentView } from "@/components/lms/assignment-view";
import { requireAuthenticatedSession } from "@/lib/authenticated-session";
import { fetchLmsAssignmentDetail } from "@/lib/lms-api";

export const metadata = {
  title: "Vormex LMS | Assignment",
  description: "Assignment detail, submission, and review flow inside the LMS.",
};

export default async function AssignmentDetailPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = await params;
  const nextPath = `/assignments/${assignmentId}`;
  const { session, user } = await requireAuthenticatedSession(nextPath);
  const result = await fetchLmsAssignmentDetail(session.access_token, assignmentId);

  if (result.status === 401) {
    redirect(`/auth?next=${encodeURIComponent(nextPath)}`);
  }

  if (result.status === 404 || !result.data) {
    notFound();
  }

  return (
    <AssignmentView
      data={result.data}
      userEmail={user.email ?? null}
    />
  );
}
