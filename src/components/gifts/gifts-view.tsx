import { AppShell } from "@/components/lms/learning-shell";
import FeatureSpotlightDemo from "@/components/ui/demo";

type GiftsViewProps = {
  userEmail: string | null;
};

export function GiftsView({ userEmail }: GiftsViewProps) {
  return (
    <AppShell
      activeSection="gifts"
      userEmail={userEmail}
    >
      <FeatureSpotlightDemo />
    </AppShell>
  );
}
