import { AppShell } from "@/components/lms/learning-shell";
import { AIChatInput } from "@/components/ui/ai-chat-input";

type VormexAIViewProps = {
  userEmail: string | null;
};

export function VormexAIView({ userEmail }: VormexAIViewProps) {
  return (
    <AppShell
      activeSection="vormex-ai"
      userEmail={userEmail}
    >
      <section className="relative isolate -mx-4 -mb-8 -mt-6 min-h-[calc(100vh-5rem)] overflow-hidden bg-transparent sm:-mx-6 sm:-mt-8 lg:-mx-8 xl:-mt-6">
        <div className="relative flex min-h-[calc(100vh-5rem)] flex-col px-4 pt-10 sm:px-6 lg:px-10">
          <div className="mt-auto flex justify-center pb-12 sm:pb-16 lg:pb-20">
            <AIChatInput
              className="min-h-[320px] sm:min-h-[360px]"
              fullHeight={false}
              shellVariant="plain"
              verticalAlign="end"
            />
          </div>
        </div>
      </section>
    </AppShell>
  );
}
