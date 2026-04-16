import { GiftsView } from "@/components/gifts/gifts-view";
import { requireAuthenticatedSession } from "@/lib/authenticated-session";

export const metadata = {
  title: "Vormex LMS | Gifts",
  description: "Animated gift spotlight integrated into the app workspace.",
};

export default async function GiftsPage() {
  const { user } = await requireAuthenticatedSession("/gifts");

  return (
    <GiftsView
      userEmail={user.email ?? null}
    />
  );
}
