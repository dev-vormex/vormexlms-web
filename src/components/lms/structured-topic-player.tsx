"use client";

import dynamic from "next/dynamic";
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  FileText,
  PlayCircle,
} from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  StructuredTopicCodingSection,
  StructuredTopicContent,
  StructuredTopicDeck,
  StructuredTopicMcqSection,
  StructuredTopicVideoSection,
} from "@/lib/lms-topic-content";

const MonacoEditor = dynamic(
  () => import("@monaco-editor/react").then((module) => module.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] items-center justify-center rounded-[1.6rem] border border-slate-200 bg-slate-950 text-sm text-slate-300">
        Loading Python sandbox...
      </div>
    ),
  },
);

type StructuredTopicPlayerProps = {
  content: StructuredTopicContent;
};

export function StructuredTopicPlayer({
  content,
}: StructuredTopicPlayerProps) {
  const [activeSection, setActiveSection] = useState<"learning" | "practice">(
    "learning",
  );
  const [mcqPassed, setMcqPassed] = useState(false);
  const [codingPassed, setCodingPassed] = useState(false);
  const requiresMcq = Boolean(content.practice.mcq);
  const requiresCoding = Boolean(content.practice.coding);
  const gateSatisfied =
    (!requiresMcq || mcqPassed) &&
    (!requiresCoding || codingPassed);

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[1.9rem] border border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.12),_transparent_42%),linear-gradient(135deg,_#ffffff_0%,_#f8fafc_48%,_#eef6ff_100%)] p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.34em] text-slate-500">
              {content.template === "python_topic" ? "PROFESSIONAL PYTHON" : "STRUCTURED TOPIC"}
            </p>
            <h3 className="mt-4 text-2xl text-slate-950 sm:text-3xl">
              Learning and practice in one place
            </h3>
            {content.objective ? (
              <p className="mt-4 text-base leading-relaxed text-slate-700">
                {content.objective}
              </p>
            ) : null}
            {content.overview ? (
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {content.overview}
              </p>
            ) : null}
            {content.tags.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {content.tags.map((tag) => (
                  <span
                    className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-slate-600"
                    key={tag}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="w-full max-w-sm rounded-[1.65rem] border border-white/70 bg-white/80 p-5 backdrop-blur-sm">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">
              Practice Gate
            </p>
            <div className="mt-4 space-y-3 text-sm text-slate-700">
              <GateItem
                complete={!requiresMcq || mcqPassed}
                label={
                  requiresMcq ? "Pass the MCQ check" : "MCQ gate not required for this topic"
                }
              />
              <GateItem
                complete={!requiresCoding || codingPassed}
                label={
                  requiresCoding
                    ? "Pass the Python coding challenge"
                    : "Coding gate not required for this topic"
                }
              />
            </div>
            <div
              className={cn(
                "mt-5 rounded-[1.25rem] border px-4 py-3 text-sm",
                gateSatisfied
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-amber-200 bg-amber-50 text-amber-700",
              )}
            >
              {gateSatisfied
                ? "Practice gate satisfied. This topic is ready to count as passed once backend topic gating is connected."
                : "Both the MCQ and coding challenge are required for this Python path."}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[1.85rem] border border-slate-200 bg-white p-3 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            className={cn(
              "rounded-[1.3rem] border px-4 py-4 text-left transition",
              activeSection === "learning"
                ? "border-slate-950 bg-slate-950 text-white"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100",
            )}
            onClick={() => setActiveSection("learning")}
            type="button"
          >
            <span className="text-xs uppercase tracking-[0.26em] opacity-70">
              Learning
            </span>
            <p className="mt-2 text-base">
              Concept, deep dive reading, and guided walkthrough
            </p>
          </button>
          <button
            className={cn(
              "rounded-[1.3rem] border px-4 py-4 text-left transition",
              activeSection === "practice"
                ? "border-slate-950 bg-slate-950 text-white"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100",
            )}
            onClick={() => setActiveSection("practice")}
            type="button"
          >
            <span className="text-xs uppercase tracking-[0.26em] opacity-70">
              Practice
            </span>
            <p className="mt-2 text-base">
              Required MCQ plus Python execution sandbox
            </p>
          </button>
        </div>
      </section>

      {activeSection === "learning" ? (
        <div className="grid gap-6">
          {content.learning.concept ? (
            <VideoLessonCard
              eyebrow="Concept"
              icon={<BookOpen className="h-5 w-5" />}
              section={content.learning.concept}
            />
          ) : null}

          {content.learning.deepDive ? (
            <ReadingLessonCard
              section={content.learning.deepDive}
            />
          ) : null}

          {content.learning.walkthrough ? (
            <VideoLessonCard
              eyebrow="Coding Walkthrough"
              icon={<PlayCircle className="h-5 w-5" />}
              section={content.learning.walkthrough}
            />
          ) : null}
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          <McqPracticeCard
            mcq={content.practice.mcq}
            onPassedChange={setMcqPassed}
          />
          <CodingPracticeCard
            coding={content.practice.coding}
            onPassedChange={setCodingPassed}
          />
        </div>
      )}
    </div>
  );
}

function GateItem({
  complete,
  label,
}: {
  complete: boolean;
  label: string;
}) {
  return (
    <div className="flex items-start gap-3">
      {complete ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
      ) : (
        <span className="mt-1 h-3.5 w-3.5 rounded-full border border-slate-300 bg-white" />
      )}
      <span>{label}</span>
    </div>
  );
}

function VideoLessonCard({
  eyebrow,
  icon,
  section,
}: {
  eyebrow: string;
  icon: ReactNode;
  section: StructuredTopicVideoSection;
}) {
  return (
    <section className="rounded-[1.85rem] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-slate-600">
            {icon}
            {eyebrow}
          </div>
          <h3 className="mt-5 text-2xl text-slate-950">{section.title}</h3>
          {section.description ? (
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {section.description}
            </p>
          ) : null}
          {section.why ? (
            <div className="mt-5 rounded-[1.35rem] border border-sky-200 bg-sky-50 p-4 text-sm leading-relaxed text-sky-800">
              {section.why}
            </div>
          ) : null}
          {section.highlights.length > 0 ? (
            <ul className="mt-5 grid gap-3 text-sm leading-relaxed text-slate-700">
              {section.highlights.map((highlight) => (
                <li
                  className="rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-3"
                  key={highlight}
                >
                  {highlight}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="w-full max-w-md rounded-[1.6rem] border border-slate-200 bg-slate-950 p-5 text-white">
          <p className="text-xs uppercase tracking-[0.28em] text-white/54">
            Video Resource
          </p>
          <div className="mt-4 flex min-h-[220px] items-center justify-center rounded-[1.3rem] border border-white/10 bg-[linear-gradient(135deg,_rgba(255,255,255,0.08),_rgba(255,255,255,0.02))] p-5 text-center">
            <div>
              <PlayCircle className="mx-auto h-10 w-10 text-cyan-200" />
              <p className="mt-4 text-base text-white">
                {section.videoUrl
                  ? "Video link attached"
                  : section.bunnyId
                    ? "Bunny video id attached"
                    : "Video placeholder ready for Bunny"}
              </p>
              <p className="mt-2 text-sm text-white/60">
                {section.durationMinutes
                  ? `${section.durationMinutes} minutes`
                  : "10 to 15 minute concept block"}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {section.videoUrl ? (
              <Button
                asChild
                className="h-10 rounded-full bg-white px-4 text-slate-950 hover:bg-white/90"
              >
                <a
                  href={section.videoUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open video
                </a>
              </Button>
            ) : null}
            {section.bunnyId ? (
              <div className="inline-flex h-10 items-center rounded-full border border-white/10 bg-white/8 px-4 text-xs uppercase tracking-[0.22em] text-white/74">
                Bunny: {section.bunnyId}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function ReadingLessonCard({
  section,
}: {
  section: StructuredTopicContent["learning"]["deepDive"];
}) {
  if (!section) {
    return null;
  }

  return (
    <section className="rounded-[1.85rem] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-8">
      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-slate-600">
        <FileText className="h-4 w-4" />
        Deep Dive
      </div>
      <h3 className="mt-5 text-2xl text-slate-950">{section.title}</h3>
      {section.summary ? (
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {section.summary}
        </p>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(280px,360px)]">
        <div className="space-y-4">
          {section.paragraphs.map((paragraph, index) => (
            <p
              className="text-base leading-relaxed text-slate-700"
              key={`${paragraph.slice(0, 18)}-${index}`}
            >
              {paragraph}
            </p>
          ))}
          {section.bullets.length > 0 ? (
            <ul className="grid gap-3 text-sm leading-relaxed text-slate-700">
              {section.bullets.map((bullet) => (
                <li
                  className="rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-3"
                  key={bullet}
                >
                  {bullet}
                </li>
              ))}
            </ul>
          ) : null}
          {section.codeSample ? (
            <pre className="overflow-x-auto rounded-[1.45rem] border border-slate-200 bg-slate-950 p-5 text-sm text-slate-100">
              <code>{section.codeSample}</code>
            </pre>
          ) : null}
        </div>

        <DeckCard deck={section.ppt} />
      </div>
    </section>
  );
}

function DeckCard({
  deck,
}: {
  deck: StructuredTopicDeck | null;
}) {
  const slides = deck?.slides.length
    ? deck.slides
    : [
        {
          title: "Slide Placeholder 1",
          caption: "Embed your Bunny PPT or slide deck here later.",
        },
        {
          title: "Slide Placeholder 2",
          caption: "Keep this embedded so the learner never leaves the lesson flow.",
        },
        {
          title: "Slide Placeholder 3",
          caption: "Use short, visual, concept-first slides for beginner topics.",
        },
      ];
  const [index, setIndex] = useState(0);
  const activeSlide = slides[index] ?? slides[0];

  return (
    <aside className="rounded-[1.6rem] border border-slate-200 bg-[linear-gradient(180deg,_#f8fafc_0%,_#eef6ff_100%)] p-5">
      <p className="text-xs uppercase tracking-[0.28em] text-slate-500">
        Embedded Deck
      </p>
      <h4 className="mt-3 text-lg text-slate-950">
        {deck?.title ?? "Presentation deck placeholder"}
      </h4>
      {deck?.embedUrl ? (
        <div className="mt-4 overflow-hidden rounded-[1.25rem] border border-slate-200 bg-white">
          <iframe
            className="h-[320px] w-full"
            src={deck.embedUrl}
            title={deck.title}
          />
        </div>
      ) : (
        <div className="mt-4 rounded-[1.4rem] border border-dashed border-slate-300 bg-white p-5">
          <div className="flex items-center justify-between">
            <button
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100"
              onClick={() =>
                setIndex((current) => (current === 0 ? slides.length - 1 : current - 1))
              }
              type="button"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="text-xs uppercase tracking-[0.24em] text-slate-500">
              {index + 1} / {slides.length}
            </div>
            <button
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100"
              onClick={() =>
                setIndex((current) => (current === slides.length - 1 ? 0 : current + 1))
              }
              type="button"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-5 rounded-[1.3rem] border border-slate-200 bg-[linear-gradient(135deg,_#0f172a,_#1e293b)] p-6 text-white">
            <p className="text-xs uppercase tracking-[0.28em] text-white/56">
              Carousel Placeholder
            </p>
            <h5 className="mt-4 text-xl">{activeSlide.title}</h5>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              {activeSlide.caption ?? "Add slide captions or teacher notes later."}
            </p>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            No embed URL yet. The carousel stays in place so you can attach Bunny PPT
            assets later without changing the layout.
          </p>
        </div>
      )}
    </aside>
  );
}

function McqPracticeCard({
  mcq,
  onPassedChange,
}: {
  mcq: StructuredTopicMcqSection | null;
  onPassedChange: (passed: boolean) => void;
}) {
  const groupId = useId();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const questions = mcq?.questions ?? [];
  const totalQuestions = questions.length;
  const correctAnswers = questions.reduce((count, question, index) => {
    return answers[index] === question.answerIndex ? count + 1 : count;
  }, 0);
  const score = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
  const passed = totalQuestions > 0 && score >= (mcq?.passPercentage ?? 70);

  useEffect(() => {
    onPassedChange(submitted ? passed : false);
  }, [onPassedChange, passed, submitted]);

  return (
    <section className="rounded-[1.85rem] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-8">
      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-slate-600">
        <BookOpen className="h-4 w-4" />
        Practice Set
      </div>
      <h3 className="mt-5 text-2xl text-slate-950">
        {mcq?.title ?? "MCQ gate pending"}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        {mcq?.concept ??
          "Attach the question bank later. The UI is already ready for required MCQ gating."}
      </p>

      {questions.length > 0 ? (
        <div className="mt-6 space-y-5">
          {questions.map((question, questionIndex) => (
            <div
              className="rounded-[1.45rem] border border-slate-200 bg-slate-50 p-5"
              key={`${groupId}-${questionIndex}`}
            >
              <p className="text-base text-slate-950">
                {questionIndex + 1}. {question.prompt}
              </p>
              <div className="mt-4 grid gap-3">
                {question.options.map((option, optionIndex) => (
                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-[1rem] border px-4 py-3 text-sm transition",
                      answers[questionIndex] === optionIndex
                        ? "border-slate-950 bg-white text-slate-950"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100",
                    )}
                    key={`${groupId}-${questionIndex}-${optionIndex}`}
                  >
                    <input
                      checked={answers[questionIndex] === optionIndex}
                      className="mt-1"
                      name={`${groupId}-${questionIndex}`}
                      onChange={() =>
                        setAnswers((current) => ({
                          ...current,
                          [questionIndex]: optionIndex,
                        }))
                      }
                      type="radio"
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
              {submitted ? (
                <div
                  className={cn(
                    "mt-4 rounded-[1rem] border px-4 py-3 text-sm",
                    answers[questionIndex] === question.answerIndex
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-rose-200 bg-rose-50 text-rose-700",
                  )}
                >
                  {answers[questionIndex] === question.answerIndex
                    ? "Correct."
                    : `Correct answer: ${question.options[question.answerIndex] ?? "Not available"}`}
                  {question.explanation ? ` ${question.explanation}` : ""}
                </div>
              ) : null}
            </div>
          ))}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              className="h-11 rounded-full bg-slate-950 px-5 text-white transition hover:bg-slate-800"
              onClick={() => setSubmitted(true)}
              type="button"
            >
              Submit MCQ
            </Button>
            <div className="text-sm text-slate-500">
              Pass score: {mcq?.passPercentage ?? 70}%
            </div>
          </div>

          {submitted ? (
            <div
              className={cn(
                "rounded-[1.25rem] border px-4 py-3 text-sm",
                passed
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-amber-200 bg-amber-50 text-amber-700",
              )}
            >
              Score: {score}%. {passed ? "MCQ gate passed." : "Try again to pass the gate."}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-6 rounded-[1.45rem] border border-dashed border-slate-300 bg-slate-50 p-5 text-sm leading-relaxed text-slate-600">
          MCQ questions are not attached yet. Keep this section in place and add the
          question bank later.
        </div>
      )}
    </section>
  );
}

function CodingPracticeCard({
  coding,
  onPassedChange,
}: {
  coding: StructuredTopicCodingSection | null;
  onPassedChange: (passed: boolean) => void;
}) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [code, setCode] = useState(coding?.starterCode ?? 'print("Start coding")');
  const [stdin, setStdin] = useState(coding?.stdin ?? "");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [runStatus, setRunStatus] = useState<"idle" | "error" | "success">("idle");

  const passed = (() => {
    if (!coding || runStatus !== "success") {
      return false;
    }

    if (!coding.expectedOutput) {
      return true;
    }

    return normalizeText(output) === normalizeText(coding.expectedOutput);
  })();

  useEffect(() => {
    onPassedChange(passed);
  }, [onPassedChange, passed]);

  async function handleRun() {
    setIsRunning(true);
    setError(null);
    setOutput("");

    try {
      const response = await fetch("/api/codevx/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          language: "python",
          stdin,
        }),
      });
      const payload = (await response.json()) as {
        error?: string;
        output?: string;
        status?: string;
      };

      if (!response.ok) {
        setRunStatus("error");
        setError(payload.error ?? "Unable to run the Python sandbox.");
        return;
      }

      setOutput(payload.output ?? "");
      setRunStatus(payload.status === "success" ? "success" : "error");

      if (payload.status !== "success") {
        setError("The program ran but did not finish successfully.");
      }
    } catch {
      setRunStatus("error");
      setError("The coding sandbox is unavailable right now.");
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <section className="rounded-[1.85rem] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-8">
      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-slate-600">
        <Code2 className="h-4 w-4" />
        Python Sandbox
      </div>
      <h3 className="mt-5 text-2xl text-slate-950">
        {coding?.title ?? "Coding challenge pending"}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        {coding?.prompt ??
          "Attach the challenge prompt later. The Python execution surface is already ready."}
      </p>

      {coding?.hints.length ? (
        <div className="mt-5 rounded-[1.35rem] border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
            Hints
          </p>
          <ul className="mt-3 grid gap-2 text-sm leading-relaxed text-slate-700">
            {coding.hints.map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {coding ? (
        <>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              className="h-11 rounded-full bg-slate-950 px-5 text-white transition hover:bg-slate-800"
              onClick={() => setEditorOpen((current) => !current)}
              type="button"
            >
              {editorOpen ? "Hide sandbox" : "Open sandbox"}
            </Button>
            {coding.expectedOutput ? (
              <div className="inline-flex min-h-11 items-center rounded-full border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700">
                Pass check uses expected output matching
              </div>
            ) : null}
          </div>

          {editorOpen ? (
            <div className="mt-6 space-y-4">
              <div className="overflow-hidden rounded-[1.6rem] border border-slate-200">
                <MonacoEditor
                  defaultLanguage="python"
                  height="320px"
                  onChange={(value) => setCode(value ?? "")}
                  options={{
                    fontSize: 13,
                    minimap: {
                      enabled: false,
                    },
                    scrollBeyondLastLine: false,
                  }}
                  theme="vs-dark"
                  value={code}
                />
              </div>

              <div className="grid gap-4 lg:grid-cols-[minmax(0,0.88fr)_minmax(240px,0.62fr)]">
                <label className="grid gap-2 text-sm text-slate-700">
                  <span className="font-medium text-slate-900">Optional input</span>
                  <textarea
                    className="min-h-[120px] rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-slate-400"
                    onChange={(event) => setStdin(event.target.value)}
                    value={stdin}
                  />
                </label>
                <div className="rounded-[1.35rem] border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                    Expected output
                  </p>
                  <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-sm text-slate-700">
                    {coding.expectedOutput ?? "Any successful Python execution will count locally until you add an expected output."}
                  </pre>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  className="h-11 rounded-full bg-slate-950 px-5 text-white transition hover:bg-slate-800"
                  disabled={isRunning}
                  onClick={() => void handleRun()}
                  type="button"
                >
                  {isRunning ? "Running..." : "Run Python"}
                </Button>
              </div>

              <div className="rounded-[1.45rem] border border-slate-200 bg-slate-950 p-5 text-slate-100">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                  Output
                </p>
                <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-sm">
                  {output || error || "Run the sandbox to see output here."}
                </pre>
              </div>

              <div
                className={cn(
                  "rounded-[1.25rem] border px-4 py-3 text-sm",
                  passed
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : runStatus === "error"
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : "border-slate-200 bg-slate-50 text-slate-700",
                )}
              >
                {passed
                  ? "Coding gate passed."
                  : runStatus === "error"
                    ? error ?? "The coding gate is not passed yet."
                    : "Run the challenge successfully to satisfy the coding gate."}
              </div>
            </div>
          ) : null}
        </>
      ) : (
        <div className="mt-6 rounded-[1.45rem] border border-dashed border-slate-300 bg-slate-50 p-5 text-sm leading-relaxed text-slate-600">
          Coding challenge details are not attached yet. Keep this section wired to
          the existing CodeVX Python runner.
        </div>
      )}
    </section>
  );
}

function normalizeText(value: string) {
  return value.replace(/\r\n/g, "\n").trim();
}
