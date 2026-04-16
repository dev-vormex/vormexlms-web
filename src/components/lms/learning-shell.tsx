import Link from "next/link";
import { Children, type ReactNode } from "react";

import { DashboardSignOutButton } from "@/components/auth/dashboard-sign-out-button";
import { QuickRouteLink } from "@/components/ui/quick-route-link";
import { SessionNavBar } from "@/components/ui/sidebar";

export type AppSection =
  | "dashboard"
  | "courses"
  | "gifts"
  | "codevx"
  | "vormex-ai"
  | "manage";

type AppShellProps = {
  activeSection: AppSection;
  children: ReactNode;
  userEmail: string | null;
};

type LmsShellProps = {
  activeSection: AppSection;
  eyebrow: string;
  title: string;
  copy: string;
  userEmail: string | null;
  children: ReactNode;
  aside?: ReactNode;
};

const appNavigation: Array<{
  href: string;
  key: AppSection;
  label: string;
}> = [
  {
    key: "dashboard",
    href: "/dashboard",
    label: "Dashboard",
  },
  {
    key: "vormex-ai",
    href: "/vormex-ai",
    label: "Vormex-AI",
  },
  {
    key: "courses",
    href: "/courses",
    label: "My learnings",
  },
  {
    key: "codevx",
    href: "/codevx",
    label: "CodeVX",
  },
  {
    key: "manage",
    href: "/manage",
    label: "Manage",
  },
];

export function AppShell({
  activeSection,
  children,
  userEmail,
}: AppShellProps) {
  return (
    <main className="app-theme relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="relative z-10 min-h-screen">
        <SessionNavBar
          userEmail={userEmail}
        />

        <div className="mx-auto flex min-h-screen w-full max-w-[1580px] gap-4 px-4 py-4 sm:px-6 lg:px-8 xl:pl-[calc(3.05rem+2rem)] xl:pr-8">
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="sticky top-0 z-20 -mx-4 border-b border-slate-200 bg-white/95 px-4 py-4 shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 xl:hidden">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                    VORMEX LMS
                  </p>
                  <p className="mt-2 text-sm text-slate-700">
                    {userEmail ?? "Authenticated workspace"}
                  </p>
                </div>
                <DashboardSignOutButton className="h-10 rounded-full border-slate-200 bg-white px-4 text-slate-700 hover:bg-slate-100" />
              </div>
              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {appNavigation.map((item) => (
                  <MobileSidebarLink
                    active={item.key === activeSection}
                    href={item.href}
                    key={item.key}
                    label={item.label}
                  />
                ))}
              </div>
            </div>

            <div className="route-content-enter flex-1 pb-8 pt-6 sm:pt-8 xl:py-6">
              {children}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function LmsShell({
  activeSection,
  eyebrow,
  title,
  copy,
  userEmail,
  children,
  aside,
}: LmsShellProps) {
  const hasContent = Children.count(children) > 0 || Boolean(aside);

  return (
    <AppShell
      activeSection={activeSection}
      userEmail={userEmail}
    >
      <header className="max-w-4xl">
        <p className="text-xs uppercase tracking-[0.36em] text-slate-500">
          {eyebrow}
        </p>
        <h1
          className="mt-5 text-[clamp(2.7rem,5.4vw,4.85rem)] leading-[0.94] tracking-[-0.045em] text-slate-950"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {title}
        </h1>
        {copy ? (
          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {copy}
          </p>
        ) : null}
      </header>

      {hasContent ? (
        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,360px)]">
          <div className="space-y-6">{children}</div>
          {aside ? <div className="space-y-6">{aside}</div> : null}
        </div>
      ) : null}
    </AppShell>
  );
}

export function LmsPanel({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      className={`rounded-[1.85rem] border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.06)] ${className ?? ""}`}
      id={id}
    >
      {children}
    </section>
  );
}

export function LmsSectionHeading({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <>
      <p className="text-xs uppercase tracking-[0.32em] text-slate-500">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-2xl text-slate-950 sm:text-3xl">{title}</h2>
    </>
  );
}

export function LmsBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.24em] text-slate-600">
      {children}
    </span>
  );
}

export function LmsMetaItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.35rem] border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">{value}</p>
    </div>
  );
}

export function LmsEmptyState({
  body,
  icon,
  title,
}: {
  body: string;
  icon: ReactNode;
  title: string;
}) {
  return (
    <div className="rounded-[1.65rem] border border-dashed border-slate-300 bg-slate-50 p-6">
      <div className="inline-flex rounded-full border border-slate-200 bg-white p-3 text-slate-600">
        {icon}
      </div>
      <h3 className="mt-4 text-xl text-slate-950">{title}</h3>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
        {body}
      </p>
    </div>
  );
}

export function LmsQuickLink({
  href,
  label,
  note,
}: {
  href: string;
  label: string;
  note: string;
}) {
  return (
    <QuickRouteLink
      className="h-auto justify-between rounded-[1.35rem] border border-slate-200 bg-slate-50 px-4 py-3 text-left text-slate-900 transition hover:bg-slate-100"
      href={href}
      label={label}
      note={note}
      pendingNote="Opening the next workspace now."
    />
  );
}

export function formatLmsDateTime(value: string | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function MobileSidebarLink({
  active,
  href,
  label,
}: {
  active: boolean;
  href: string;
  label: string;
}) {
  return (
    <Link
      className={`inline-flex shrink-0 items-center rounded-full border px-4 py-2 text-sm transition ${
        active
          ? "border-slate-950 bg-slate-950 text-slate-50"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
      }`}
      href={href}
    >
      {label}
    </Link>
  );
}
