import { AppShell, type AppSection } from "@/components/lms/learning-shell";

type LmsLoadingShellProps = {
  activeSection: AppSection;
  eyebrow: string;
};

export function LmsLoadingShell({
  activeSection,
  eyebrow,
}: LmsLoadingShellProps) {
  return (
    <AppShell
      activeSection={activeSection}
      userEmail="Loading workspace"
    >
      <div className="mx-auto w-full max-w-7xl animate-pulse">
        <header className="max-w-4xl">
          <p className="text-xs uppercase tracking-[0.36em] text-slate-500">
            {eyebrow}
          </p>
          <div className="mt-5 h-14 max-w-xl rounded-full bg-slate-200" />
          <div className="mt-4 h-5 max-w-3xl rounded-full bg-slate-200/80" />
        </header>

        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,360px)]">
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                className="rounded-[1.85rem] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-8"
                key={`main-${index}`}
              >
                <div className="h-4 w-32 rounded-full bg-slate-200" />
                <div className="mt-4 h-8 max-w-md rounded-full bg-slate-200/90" />
                <div className="mt-6 grid gap-3">
                  <div className="h-4 rounded-full bg-slate-200/80" />
                  <div className="h-4 rounded-full bg-slate-200/80" />
                  <div className="h-24 rounded-[1.35rem] bg-slate-100" />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                className="rounded-[1.85rem] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-7"
                key={`aside-${index}`}
              >
                <div className="h-4 w-24 rounded-full bg-slate-200" />
                <div className="mt-4 h-7 w-48 rounded-full bg-slate-200/90" />
                <div className="mt-6 grid gap-3">
                  <div className="h-16 rounded-[1.2rem] bg-slate-100" />
                  <div className="h-16 rounded-[1.2rem] bg-slate-100" />
                  <div className="h-16 rounded-[1.2rem] bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
