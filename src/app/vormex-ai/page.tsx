import { VormexAIView } from "@/components/vormex-ai/vormex-ai-view";
import { requireAuthenticatedSession } from "@/lib/authenticated-session";

export const metadata = {
  title: "Vormex LMS | Vormex-AI",
  description:
    "AI workspace inside the LMS shell with animated prompt input controls.",
};

export default async function VormexAIPage() {
  const { user } = await requireAuthenticatedSession("/vormex-ai");

  return (
    <VormexAIView
      userEmail={user.email ?? null}
    />
  );
}
