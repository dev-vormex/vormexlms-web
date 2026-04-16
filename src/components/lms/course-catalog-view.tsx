"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheckBig,
  CircleDotDashed,
  CirclePlay,
  Code2,
  FileText,
  GraduationCap,
  Lock,
  MonitorPlay,
  PanelsTopLeft,
} from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/lms/learning-shell";
import { cn } from "@/lib/utils";
import {
  getModuleCurrentTopic,
  getTopicSectionHref,
  mockProfessionalPythonCourse,
  type MockCycle,
  type MockModule,
  type MockTopic,
  type TopicSectionItem,
  type TopicSectionKind,
  type TopicStatus,
} from "@/lib/mock-professional-python";

type CourseCatalogViewProps = {
  userEmail: string | null;
};

const sectionOrder: TopicSectionKind[] = [
  "class",
  "slides",
  "reading",
  "quiz-a",
  "quiz-b",
  "mcq",
  "daily-quiz",
  "coding",
];

function getSectionOrderWeight(kind: TopicSectionKind) {
  const index = sectionOrder.indexOf(kind);
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
}

function sortSectionsByLearningOrder(sections: TopicSectionItem[]) {
  return [...sections].sort(
    (left, right) =>
      getSectionOrderWeight(left.kind) - getSectionOrderWeight(right.kind),
  );
}

export function CourseCatalogView({ userEmail }: CourseCatalogViewProps) {
  const router = useRouter();
  const cycles = mockProfessionalPythonCourse.cycles;
  const initialCycle = cycles[0];
  const initialModule = initialCycle?.modules[0];
  const initialTopicId = initialModule
    ? getModuleCurrentTopic(initialModule)?.id ?? initialModule.topics[0]?.id ?? ""
    : "";

  const [selectedCycleId, setSelectedCycleId] = useState(initialCycle?.id ?? "");
  const [selectedModuleId, setSelectedModuleId] = useState(initialModule?.id ?? "");
  const [expandedTopicId, setExpandedTopicId] = useState(initialTopicId);

  const selectedCycle =
    cycles.find((cycle) => cycle.id === selectedCycleId) ?? initialCycle ?? null;

  const selectedModule =
    selectedCycle?.modules.find((module) => module.id === selectedModuleId) ??
    selectedCycle?.modules[0] ??
    initialModule ??
    null;

  useEffect(() => {
    if (!selectedModule) {
      return;
    }

    for (const topic of selectedModule.topics) {
      if (topic.status === "locked") {
        continue;
      }

      router.prefetch(`/lessons/${topic.id}`);
    }
  }, [router, selectedModule]);

  if (!selectedCycle || !selectedModule) {
    return (
      <AppShell
        activeSection="courses"
        userEmail={userEmail}
      >
        <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-8 text-slate-600">
          Python course data is not available yet.
        </div>
      </AppShell>
    );
  }

  const selectedCycleIndex = cycles.findIndex((cycle) => cycle.id === selectedCycle.id);

  function handleSelectCycle(cycle: MockCycle) {
    setSelectedCycleId(cycle.id);

    const nextModule = cycle.modules[0];

    if (!nextModule) {
      return;
    }

    setSelectedModuleId(nextModule.id);
    setExpandedTopicId(
      getModuleCurrentTopic(nextModule)?.id ?? nextModule.topics[0]?.id ?? "",
    );
  }

  function handleSelectModule(module: MockModule) {
    setSelectedModuleId(module.id);
    setExpandedTopicId(
      getModuleCurrentTopic(module)?.id ?? module.topics[0]?.id ?? "",
    );
  }

  return (
    <AppShell
      activeSection="courses"
      userEmail={userEmail}
    >
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(360px,395px)]">
        <section className="space-y-6">
          <header className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.34em] text-slate-500">
              MY LEARNINGS
            </p>
            <h1
              className="mt-4 text-[clamp(2.8rem,5vw,4.85rem)] leading-[0.94] tracking-[-0.045em] text-slate-950"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Python
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Choose a phase first. Then choose a module. The topic plan for the
              selected module appears on the right.
            </p>
          </header>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_25px_60px_rgba(15,23,42,0.06)] sm:p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                  Step 1
                </p>
                <h2 className="mt-2 text-2xl text-slate-950">Choose A Phase</h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-600">
                <GraduationCap className="h-4 w-4" />
                {cycles.length} phases
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
              {cycles.map((cycle, index) => (
                <PhaseCard
                  active={cycle.id === selectedCycle.id}
                  cycle={cycle}
                  key={cycle.id}
                  label={readPhaseLabel(index)}
                  onClick={() => handleSelectCycle(cycle)}
                />
              ))}
            </div>
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_25px_60px_rgba(15,23,42,0.06)] sm:p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                  Step 2
                </p>
                <h2 className="mt-2 text-2xl text-slate-950">
                  {readPhaseLabel(selectedCycleIndex)}
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-600">
                <CircleDotDashed className="h-4 w-4" />
                {selectedCycle.modules.length} modules
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                Modules
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Select one module to view its topic plan.
              </p>
            </div>

            <div className="mt-4 space-y-3">
              {selectedCycle.modules.map((module, index) => (
                <ModuleCard
                  active={module.id === selectedModule.id}
                  key={module.id}
                  module={module}
                  moduleLabel={`Module ${index + 1}`}
                  onClick={() => handleSelectModule(module)}
                />
              ))}
            </div>
          </section>
        </section>

        <aside className="sticky top-6 h-fit rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_30px_70px_rgba(15,23,42,0.08)] sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                Selected Module
              </p>
              <h2 className="mt-2 text-[1.9rem] leading-tight text-slate-950">
                {selectedModule.title}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Inside {readPhaseLabel(selectedCycleIndex)}
              </p>
            </div>
            <span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-slate-700">
              {selectedModule.progressPercent}% complete
            </span>
          </div>

          <div className="mt-5">
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-slate-950"
                style={{ width: `${selectedModule.progressPercent}%` }}
              />
            </div>
            <div className="mt-3 flex items-center gap-3 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2">
                <CircleDotDashed className="h-4 w-4" />
                {selectedModule.estimatedHoursLabel}
              </span>
              <span>Module progress</span>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
              Course Plan
            </p>
            <p className="mt-2 text-sm text-slate-500">
              {selectedModule.topics.length} topics in this module
            </p>
          </div>

          <div className="mt-5 max-h-[72vh] space-y-3 overflow-y-auto pr-1">
            {selectedModule.topics.map((topic) => (
              <TopicAccordion
                expanded={expandedTopicId === topic.id}
                key={topic.id}
                onToggle={() =>
                  setExpandedTopicId((current) => (current === topic.id ? "" : topic.id))
                }
                topic={topic}
              />
            ))}
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

function PhaseCard({
  active,
  cycle,
  label,
  onClick,
}: {
  active: boolean;
  cycle: MockCycle;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className={cn(
        "rounded-[1.45rem] border p-4 text-left transition",
        active
          ? "border-slate-900 bg-white shadow-[0_14px_35px_rgba(15,23,42,0.08)]"
          : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white",
      )}
      onClick={onClick}
      type="button"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-base font-medium text-slate-950">{cycle.title}</p>
        </div>
        {active ? (
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-900 bg-slate-950 text-white">
            <Check className="h-4 w-4" />
          </span>
        ) : (
          <ChevronRight className="mt-1 h-4 w-4 text-slate-400" />
        )}
      </div>

      <p className="mt-4 text-sm text-slate-600">{cycle.modules.length} modules</p>
    </button>
  );
}

function ModuleCard({
  active,
  module,
  moduleLabel,
  onClick,
}: {
  active: boolean;
  module: MockModule;
  moduleLabel: string;
  onClick: () => void;
}) {
  return (
    <button
      className={cn(
        "flex w-full items-center justify-between gap-4 rounded-[1.35rem] border px-4 py-4 text-left transition",
        active
          ? "border-slate-900 bg-white shadow-[0_14px_35px_rgba(15,23,42,0.08)]"
          : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white",
      )}
      onClick={onClick}
      type="button"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
            {moduleLabel}
          </span>
          {active ? (
            <span className="rounded-full border border-slate-300 bg-slate-50 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-700">
              Active
            </span>
          ) : null}
        </div>
        <p className="mt-2 text-base font-medium text-slate-950">{module.title}</p>
        <p className="mt-2 text-sm text-slate-500">{module.subtitle}</p>
      </div>

      <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600">
        {active ? <Check className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </div>
    </button>
  );
}

function TopicAccordion({
  expanded,
  onToggle,
  topic,
}: {
  expanded: boolean;
  onToggle: () => void;
  topic: MockTopic;
}) {
  return (
    <div className="overflow-hidden rounded-[1.45rem] border border-slate-200 bg-white">
      <button
        className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left"
        onClick={onToggle}
        type="button"
      >
        <div className="flex min-w-0 items-start gap-3">
          <TopicStatusIndicator status={topic.status} />
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
              Topic
            </p>
            <p className="truncate text-sm font-medium text-slate-900">{topic.title}</p>
          </div>
        </div>
        {expanded ? (
          <ChevronDown className="h-4 w-4 text-slate-500" />
        ) : (
          <ChevronRight className="h-4 w-4 text-slate-500" />
        )}
      </button>

      {expanded ? (
        <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-3">
          <p className="text-sm leading-relaxed text-slate-600">{topic.summary}</p>
          <div className="mt-3 space-y-1.5">
            {sortSectionsByLearningOrder(topic.sections).map((section) => (
              <ContentItemLink
                key={section.id}
                section={section}
                topicId={topic.id}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function TopicStatusIndicator({ status }: { status: TopicStatus }) {
  if (status === "completed") {
    return <CircleCheckBig className="mt-0.5 h-5 w-5 text-slate-900" />;
  }

  if (status === "current") {
    return (
      <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-slate-900">
        <span className="h-2 w-2 rounded-full bg-slate-900" />
      </span>
    );
  }

  if (status === "next") {
    return <span className="mt-0.5 inline-flex h-5 w-5 rounded-full border-2 border-slate-400" />;
  }

  return <Lock className="mt-0.5 h-4.5 w-4.5 text-slate-300" />;
}

function ContentItemLink({
  section,
  topicId,
}: {
  section: TopicSectionItem;
  topicId: string;
}) {
  const router = useRouter();
  const Icon = readSectionIcon(section.kind);
  const href = getTopicSectionHref(topicId, section.kind);
  const prefetchPath = `/lessons/${topicId}`;

  if (section.state === "locked") {
    return (
      <div className="flex items-center gap-3 rounded-[1rem] px-3 py-2 text-sm text-slate-400">
        <Lock className="h-3.5 w-3.5" />
        <span>{section.label}</span>
      </div>
    );
  }

  return (
    <Link
      className="flex items-center gap-3 rounded-[1rem] px-3 py-2 text-sm text-slate-600 transition hover:bg-white hover:text-slate-950"
      href={href}
      onFocus={() => router.prefetch(prefetchPath)}
      onMouseEnter={() => router.prefetch(prefetchPath)}
      prefetch
    >
      {section.state === "completed" ? (
        <CircleCheckBig className="h-3.5 w-3.5 text-slate-900" />
      ) : (
        <Icon className="h-3.5 w-3.5 text-slate-700" />
      )}
      <span>{section.label}</span>
    </Link>
  );
}

function readPhaseLabel(index: number) {
  return `Phase ${index + 1}`;
}

function readSectionIcon(kind: TopicSectionItem["kind"]) {
  switch (kind) {
    case "class":
      return MonitorPlay;
    case "slides":
      return PanelsTopLeft;
    case "reading":
      return FileText;
    case "quiz-a":
    case "quiz-b":
    case "daily-quiz":
      return CirclePlay;
    case "mcq":
      return BookOpen;
    case "coding":
      return Code2;
    default:
      return CirclePlay;
  }
}
