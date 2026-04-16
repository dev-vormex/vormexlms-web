"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Code2,
  FileCode2,
  Globe,
  Layers3,
  LoaderCircle,
} from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/lms/learning-shell";
import { cn } from "@/lib/utils";

type CourseSelectionViewProps = {
  userEmail: string | null;
};

const courseOptions = [
  {
    id: "python",
    title: "Python",
    summary:
      "Start with foundations, move through problem solving, OOP, FastAPI, and a full-stack app.",
    meta: "Live now",
    href: "/courses/python",
    icon: Code2,
    interactive: true,
  },
  {
    id: "web-development",
    title: "Web Development",
    summary:
      "Frontend, backend, deployment, and product-building flow will be added here later.",
    meta: "No data yet",
    icon: Globe,
    interactive: false,
  },
  {
    id: "c",
    title: "C",
    summary:
      "Core programming, memory, pointers, and systems fundamentals can be added as another parent course.",
    meta: "No data yet",
    icon: FileCode2,
    interactive: false,
  },
  {
    id: "cpp",
    title: "C++",
    summary:
      "OOP, STL, problem solving, and application structure can be added here later.",
    meta: "No data yet",
    icon: Layers3,
    interactive: false,
  },
];

export function CourseSelectionView({ userEmail }: CourseSelectionViewProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    router.prefetch("/courses/python");
  }, [router]);

  useEffect(() => {
    if (!pendingHref || !pathname) {
      return;
    }

    if (pathname === pendingHref) {
      setPendingHref(null);
    }
  }, [pathname, pendingHref]);

  useEffect(() => {
    if (!pendingHref) {
      return;
    }

    const timer = window.setTimeout(() => {
      setPendingHref(null);
    }, 8000);

    return () => window.clearTimeout(timer);
  }, [pendingHref]);

  return (
    <AppShell
      activeSection="courses"
      userEmail={userEmail}
    >
      <div className="space-y-8">
        <header className="max-w-4xl">
          <p className="text-xs uppercase tracking-[0.34em] text-slate-500">
            MY LEARNINGS
          </p>
          <h1
            className="mt-4 text-[clamp(2.8rem,5vw,4.85rem)] leading-[0.94] tracking-[-0.045em] text-slate-950"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Choose A Course
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Pick a parent course first. After selecting a course like Python, the
            app opens that course and shows its cycles, modules, topics, and
            practice flow.
          </p>
        </header>

        <section className="grid gap-5 md:grid-cols-2">
          {courseOptions.map((course) => {
            const Icon = course.icon;

            if (!course.interactive) {
              return (
                <div
                  className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_25px_60px_rgba(15,23,42,0.06)]"
                  key={course.id}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-[1rem] border border-slate-200 bg-slate-50 text-slate-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-500">
                      {course.meta}
                    </span>
                  </div>

                  <h2 className="mt-6 text-2xl text-slate-950">{course.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {course.summary}
                  </p>

                  <div className="mt-6 rounded-[1.2rem] border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                    This course shell is reserved, but no curriculum is connected yet.
                  </div>
                </div>
              );
            }

            const isOpening = pendingHref === course.href;

            return (
              <Link
                className={cn(
                  "group rounded-[2rem] border border-slate-900 bg-white p-6 shadow-[0_25px_60px_rgba(15,23,42,0.08)] transition hover:bg-slate-50",
                )}
                href={course.href!}
                key={course.id}
                onClick={(event) => {
                  if (
                    event.defaultPrevented ||
                    event.button !== 0 ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  ) {
                    return;
                  }

                  event.preventDefault();

                  if (pendingHref === course.href) {
                    return;
                  }

                  setPendingHref(course.href!);
                  router.push(course.href!);
                }}
                onFocus={() => router.prefetch(course.href!)}
                onMouseEnter={() => router.prefetch(course.href!)}
                prefetch
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-[1rem] border border-slate-900 bg-slate-100 text-slate-900">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-700">
                    {course.meta}
                  </span>
                </div>

                <h2 className="mt-6 text-2xl text-slate-950">{course.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {course.summary}
                </p>

                <div className="mt-6 flex items-center justify-between rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 transition group-hover:border-slate-300">
                  <span>{isOpening ? "Opening Python..." : "Open Python course"}</span>
                  {isOpening ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </div>
              </Link>
            );
          })}
        </section>
      </div>
    </AppShell>
  );
}
