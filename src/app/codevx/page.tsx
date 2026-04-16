import { CodeVXWorkspaceEntry } from "@/components/codevx/codevx-workspace-entry";
import { requireAuthenticatedSession } from "@/lib/authenticated-session";

export const metadata = {
  title: "Vormex LMS | CodeVX",
  description:
    "Interactive coding workspace with language switching and live preview surfaces.",
};

export default async function CodeVXPage() {
  const { user } = await requireAuthenticatedSession("/codevx");

  return (
    <CodeVXWorkspaceEntry
      userEmail={user.email ?? null}
    />
  );
}
