"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheckBig,
  Code2,
  FileText,
  Lock,
  Menu,
  MonitorPlay,
  NotebookTabs,
  PanelsTopLeft,
  Search,
  X,
} from "lucide-react";
import {
  type MouseEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useState,
} from "react";

import { AppShell } from "@/components/lms/learning-shell";
import { LessonNotesPanel } from "@/components/lms/lesson-notes-panel";
import { LessonVideoCodeVX } from "@/components/lms/lesson-video-codevx";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  getAdjacentTopics,
  getTopicSectionHref,
  type MockModule,
  type MockTopic,
  type QuizQuestion,
  type TopicSectionItem,
  type TopicSectionKind,
} from "@/lib/mock-professional-python";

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

function sortSectionsByLearningOrder<T extends { kind: TopicSectionKind }>(
  sections: T[],
) {
  return [...sections].sort(
    (left, right) =>
      getSectionOrderWeight(left.kind) - getSectionOrderWeight(right.kind),
  );
}

type PythonLessonPlayerProps = {
  initialSection?: TopicSectionKind;
  module: MockModule;
  topic: MockTopic;
  userEmail: string | null;
};

export function PythonLessonPlayer({
  initialSection,
  module,
  topic,
  userEmail,
}: PythonLessonPlayerProps) {
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [expandedFlyoutTopicId, setExpandedFlyoutTopicId] = useState(topic.id);
  const { previous, next } = useMemo(
    () => getAdjacentTopics(module, topic.id),
    [module, topic.id],
  );

  useEffect(() => {
    setExpandedFlyoutTopicId(topic.id);
  }, [topic.id]);

  useEffect(() => {
    setActiveSlideIndex(0);
  }, [topic.id]);

  useEffect(() => {
    if (!initialSection) {
      return;
    }

    const target = document.getElementById(initialSection);

    if (!target) {
      return;
    }

    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [initialSection]);

  useEffect(() => {
    for (const entry of module.topics) {
      if (entry.status === "locked") {
        continue;
      }

      router.prefetch(`/lessons/${entry.id}`);
    }
  }, [module, router]);

  const orderedReadingBlocks = useMemo(
    () =>
      topic.lesson.readingBlocks.map((block, index) => ({
        block,
        index,
      })),
    [topic.lesson.readingBlocks],
  );
  const activeSlide = topic.lesson.slides[activeSlideIndex] ?? topic.lesson.slides[0];

  return (
    <AppShell
      activeSection="courses"
      userEmail={userEmail}
    >
      <div className="space-y-4">
        <div className="rounded-[1.6rem] border border-slate-200 bg-white px-4 py-3 shadow-[0_18px_50px_rgba(15,23,42,0.05)] sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-[240px] flex-1 items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-500 lg:max-w-[420px]">
              <Search className="h-4 w-4" />
              <span>Search for topics or patterns</span>
            </div>

            <div className="flex items-center gap-4 text-sm text-slate-600">
              <Link
                className="transition hover:text-slate-950"
                href="/dashboard"
              >
                Home
              </Link>
              <Link
                className="transition hover:text-slate-950"
                href="/codevx"
              >
                Code Playground
              </Link>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
                {userEmail ? userEmail.split("@")[0] : "Learner"}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="flex items-center">
            <Button
              className="h-10 rounded-full border border-slate-200 bg-white px-4 text-slate-700 hover:bg-slate-100"
              onClick={() => setNavOpen(true)}
              type="button"
              variant="ghost"
            >
              <Menu className="mr-2 h-4 w-4" />
              Topics
            </Button>
          </div>

          <section
            className={cn(
              "overflow-hidden rounded-[2rem] bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.92))] p-4 shadow-[0_24px_80px_rgba(15,23,42,0.08)] sm:p-5 lg:p-6",
              initialSection === "class" && "ring-2 ring-sky-100",
            )}
            id="class"
          >
            <LessonVideoCodeVX
              title={topic.lesson.video.title}
              userEmail={userEmail}
              videoUrl={topic.lesson.video.url}
            />
          </section>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_340px]">
            <section className="min-w-0 space-y-5">
              <SectionFrame
              id="slides"
              selected={initialSection === "slides"}
              title="Slides"
              >
              <div className="space-y-4">
                <div className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white">
                  <div className="border-b border-slate-100 px-4 py-3 text-sm text-slate-500">
                    Mock carousel for Bunny / PPT embed
                  </div>
                  <div className="p-5 sm:p-7">
                    <div className="rounded-[1.45rem] border border-slate-200 bg-slate-50 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                        Slide {activeSlideIndex + 1}
                      </p>
                      <h2 className="mt-3 text-3xl leading-tight text-slate-950">
                        {activeSlide.title}
                      </h2>
                      <p className="mt-4 text-base leading-relaxed text-slate-700">
                        {activeSlide.body}
                      </p>
                      <ul className="mt-5 grid gap-3">
                        {activeSlide.bullets.map((bullet) => (
                          <li
                            className="rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-700"
                            key={bullet}
                          >
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3">
                  <button
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100"
                    onClick={() =>
                      setActiveSlideIndex((current) =>
                        current === 0 ? topic.lesson.slides.length - 1 : current - 1,
                      )
                    }
                    type="button"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="text-sm text-slate-500">
                    {activeSlideIndex + 1} / {topic.lesson.slides.length}
                  </div>
                  <button
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100"
                    onClick={() =>
                      setActiveSlideIndex((current) =>
                        current === topic.lesson.slides.length - 1 ? 0 : current + 1,
                      )
                    }
                    type="button"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </SectionFrame>

            <SectionFrame
              id="reading"
              selected={initialSection === "reading"}
              title="Reading Material"
            >
              <div className="space-y-4">
                {orderedReadingBlocks.map(({ block, index }) => (
                  <div
                    className="rounded-[1.4rem] border border-slate-200 bg-slate-50 p-5"
                    key={`${block.heading}-${index}`}
                  >
                    <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                      Reading Section {index + 1}
                    </p>
                    <h3 className="text-xl text-slate-950">{block.heading}</h3>
                    <div className="mt-3 space-y-3">
                      {block.paragraphs.map((paragraph) => (
                        <p
                          className="text-sm leading-relaxed text-slate-700"
                          key={paragraph}
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                    {block.bullets.length > 0 ? (
                      <ul className="mt-4 grid gap-2">
                        {block.bullets.map((bullet) => (
                          <li
                            className="rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
                            key={bullet}
                          >
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {block.codeExample ? (
                      <pre className="mt-4 overflow-x-auto rounded-[1rem] border border-slate-200 bg-slate-950 p-4 text-sm text-slate-100">
                        <code>{block.codeExample}</code>
                      </pre>
                    ) : null}
                  </div>
                ))}
              </div>
            </SectionFrame>

            <QuizSection
              id="quiz-a"
              questions={topic.lesson.quizzes.classroomA}
              selected={initialSection === "quiz-a"}
              title="Classroom Quiz A"
            />
            <QuizSection
              id="quiz-b"
              questions={topic.lesson.quizzes.classroomB}
              selected={initialSection === "quiz-b"}
              title="Classroom Quiz B"
            />
            <QuizSection
              id="mcq"
              passLabel="Required gate for the next topic"
              questions={topic.lesson.quizzes.mcqPractice}
              selected={initialSection === "mcq"}
              title="MCQ Practice"
            />
            {topic.lesson.quizzes.dailyQuiz ? (
              <QuizSection
                id="daily-quiz"
                questions={topic.lesson.quizzes.dailyQuiz}
                selected={initialSection === "daily-quiz"}
                title="Daily Quiz"
              />
            ) : null}

            <CodingPracticeSection
              coding={topic.lesson.codingPractice}
              id="coding"
              selected={initialSection === "coding"}
            />
          </section>

          <aside className="space-y-5">
            <div className="sticky top-6 space-y-5">
              <div className="overflow-hidden rounded-[1.6rem] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
                <div className="border-b border-slate-200 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Notes
                  </p>
                </div>
                <div className="p-4">
                  <LessonNotesPanel
                    initialValue={topic.lesson.notesTemplate}
                    lessonKey={topic.id}
                    textareaClassName="min-h-[360px]"
                  />
                </div>
              </div>

              <div className="rounded-[1.6rem] border border-slate-200 bg-white p-4 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                  Topic Navigation
                </p>
                <div className="mt-4 grid gap-3">
                  <TopicDirectionCard
                    href={previous ? `/lessons/${previous.id}` : undefined}
                    label="Previous"
                    title={previous?.title ?? "No previous topic"}
                  />
                  <TopicDirectionCard
                    href={next ? `/lessons/${next.id}` : undefined}
                    label="Next"
                    title={next?.title ?? "No next topic"}
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
      </div>

      <AnimatePresence>
        {navOpen ? (
          <>
            <motion.button
              aria-label="Close topic navigation overlay"
              className="fixed inset-0 z-30 bg-slate-950/6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNavOpen(false)}
              type="button"
            />
            <motion.div
              className="fixed left-0 top-0 z-40 h-full w-[320px] border-r border-slate-200 bg-white p-4 shadow-[0_30px_80px_rgba(15,23,42,0.14)]"
              initial={{ x: -48, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -72, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    {module.title}
                  </p>
                  <h2 className="mt-2 text-lg text-slate-950">{topic.title}</h2>
                </div>
                <button
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100"
                  onClick={() => setNavOpen(false)}
                  type="button"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="minimal-scrollbar mt-6 max-h-[calc(100vh-112px)] space-y-2 overflow-y-auto pr-2">
                {module.topics.map((entry) => (
                  <div
                    className={cn(
                      "rounded-[1.15rem] border px-3 py-3",
                      expandedFlyoutTopicId === entry.id
                        ? "border-slate-900 bg-white shadow-[0_10px_20px_rgba(15,23,42,0.06)]"
                        : "border-slate-200 bg-white",
                    )}
                    key={entry.id}
                  >
                    <button
                      className="flex w-full items-start gap-3 text-left"
                      onClick={() =>
                        setExpandedFlyoutTopicId((current) =>
                          current === entry.id ? "" : entry.id,
                        )
                      }
                      type="button"
                    >
                      <TopicStateGlyph status={entry.status} />
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                          Topic
                        </p>
                        <p className="text-sm leading-relaxed text-slate-900">
                          {entry.title}
                        </p>
                      </div>
                      {expandedFlyoutTopicId === entry.id ? (
                        <ChevronDown className="ml-auto mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                      ) : (
                        <ChevronRight className="ml-auto mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                      )}
                    </button>
                    {expandedFlyoutTopicId === entry.id ? (
                      <div className="mt-3 space-y-1 pl-7">
                        {sortSectionsByLearningOrder(entry.sections).map((section) => (
                          <FlyoutSectionLink
                            currentTopicId={topic.id}
                            key={section.id}
                            section={section}
                            onSelect={() => setNavOpen(false)}
                            topicId={entry.id}
                          />
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </AppShell>
  );
}

function SectionFrame({
  children,
  id,
  selected,
  title,
}: {
  children: ReactNode;
  id: string;
  selected?: boolean;
  title: string;
}) {
  return (
    <section
      className={cn(
        "rounded-[1.6rem] border bg-white p-4 shadow-[0_18px_50px_rgba(15,23,42,0.05)] sm:p-5",
        selected ? "border-slate-950 ring-2 ring-slate-200" : "border-slate-200",
      )}
      id={id}
    >
      <h2 className="text-lg font-medium text-slate-950">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function TopicDirectionCard({
  href,
  label,
  title,
}: {
  href?: string;
  label: string;
  title: string;
}) {
  const router = useRouter();
  const content = (
    <div className="rounded-[1.2rem] border border-slate-200 bg-slate-50 p-4 transition hover:border-slate-300 hover:bg-slate-100">
      <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-medium text-slate-900">{title}</p>
    </div>
  );

  if (!href) {
    return content;
  }

  const [targetPath] = href.split("?");

  return (
    <Link
      href={href}
      onFocus={() => router.prefetch(targetPath)}
      onMouseEnter={() => router.prefetch(targetPath)}
      prefetch
    >
      {content}
    </Link>
  );
}

function QuizSection({
  id,
  passLabel,
  questions,
  selected,
  title,
}: {
  id: string;
  passLabel?: string;
  questions: QuizQuestion[];
  selected?: boolean;
  title: string;
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [examState, setExamState] = useState<"idle" | "running" | "finished">(
    "idle",
  );
  const [isExamOpen, setIsExamOpen] = useState(false);
  const answeredCount = questions.reduce((count, _question, index) => {
    return typeof answers[index] === "number" ? count + 1 : count;
  }, 0);
  const correctCount = questions.reduce((count, question, index) => {
    return answers[index] === question.correctIndex ? count + 1 : count;
  }, 0);
  const score =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const canSubmit = questions.length > 0 && answeredCount === questions.length;

  function handleOpenExam() {
    if (examState === "idle") {
      setAnswers({});
      setExamState("running");
    }

    setIsExamOpen(true);
  }

  function handleRetakeExam() {
    setAnswers({});
    setExamState("running");
    setIsExamOpen(true);
  }

  return (
    <SectionFrame
      id={id}
      selected={selected}
      title={title}
    >
      {passLabel ? (
        <div className="mb-4 rounded-[1rem] border border-slate-300 bg-slate-100 px-4 py-3 text-sm text-slate-700">
          {passLabel}
        </div>
      ) : null}

      <div className="rounded-[1.35rem] border border-slate-200 bg-slate-50 p-4 sm:p-5">
        <p className="text-sm leading-relaxed text-slate-700">
          This quiz runs in exam mode. Start the exam to open full-screen questions.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-500">
          <span>{questions.length} Questions</span>
          <span>•</span>
          <span>Marks shown after submit</span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            className="h-11 rounded-full bg-slate-950 px-5 text-white transition hover:bg-slate-800"
            onClick={handleOpenExam}
            type="button"
          >
            {examState === "finished"
              ? "Review result"
              : examState === "running"
                ? "Continue exam"
                : "Start exam"}
          </Button>
          {examState === "finished" ? (
            <Button
              className="h-11 rounded-full border border-slate-200 bg-white px-5 text-slate-700 transition hover:bg-slate-100"
              onClick={handleRetakeExam}
              type="button"
              variant="ghost"
            >
              Retake exam
            </Button>
          ) : null}
        </div>
      </div>

      {examState === "finished" ? (
        <div className="mt-4 rounded-[1.2rem] border border-slate-900 bg-slate-950 p-4 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-300">
            Final Marks
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {correctCount}/{questions.length} ({score}%)
          </p>
          <p className="mt-2 text-sm text-slate-300">
            You can reopen the result screen anytime or retake this exam.
          </p>
        </div>
      ) : null}

      <AnimatePresence>
        {isExamOpen ? (
          <motion.div
            className="fixed inset-0 z-[90] p-3 sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.button
              aria-label="Close exam"
              className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsExamOpen(false)}
              type="button"
            />

            <motion.div
              className="relative mx-auto flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_35px_90px_rgba(15,23,42,0.24)]"
              initial={{ y: 20, scale: 0.985, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 18, scale: 0.99, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-7">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Exam Mode
                  </p>
                  <h3 className="mt-1 text-lg text-slate-950">{title}</h3>
                </div>
                <button
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100"
                  onClick={() => setIsExamOpen(false)}
                  type="button"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {examState !== "finished" ? (
                <>
                  <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
                    <div className="space-y-4">
                      {questions.map((question, index) => (
                        <div
                          className="rounded-[1.3rem] border border-slate-200 bg-slate-50 p-4"
                          key={`${id}-${index}`}
                        >
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                            Question {index + 1}
                          </p>
                          <p className="mt-2 text-base font-medium text-slate-900">
                            {question.prompt}
                          </p>
                          <div className="mt-3 grid gap-2">
                            {question.options.map((option, optionIndex) => (
                              <label
                                className={cn(
                                  "flex items-start gap-3 rounded-[0.95rem] border px-3 py-3 text-sm transition",
                                  answers[index] === optionIndex
                                    ? "border-slate-900 bg-white text-slate-950"
                                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100",
                                )}
                                key={option}
                              >
                                <input
                                  checked={answers[index] === optionIndex}
                                  className="mt-1"
                                  name={`${id}-${index}`}
                                  onChange={() =>
                                    setAnswers((current) => ({
                                      ...current,
                                      [index]: optionIndex,
                                    }))
                                  }
                                  type="radio"
                                />
                                <span>{option}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/80 px-5 py-4 sm:px-7">
                    <p className="text-sm text-slate-600">
                      Answered {answeredCount} of {questions.length} questions.
                    </p>
                    <Button
                      className="h-11 rounded-full bg-slate-950 px-5 text-white transition hover:bg-slate-800 disabled:opacity-55"
                      disabled={!canSubmit}
                      onClick={() => setExamState("finished")}
                      type="button"
                    >
                      Submit exam
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
                    <div className="rounded-[1.45rem] border border-slate-900 bg-slate-950 p-5 text-white sm:p-6">
                      <p className="text-xs uppercase tracking-[0.22em] text-slate-300">
                        Exam Completed
                      </p>
                      <p className="mt-2 text-3xl font-semibold">
                        {correctCount}/{questions.length}
                      </p>
                      <p className="mt-2 text-sm text-slate-300">Final score: {score}%</p>
                    </div>

                    <div className="mt-5 space-y-3">
                      {questions.map((question, index) => {
                        const selectedAnswer = answers[index];
                        const isCorrect = selectedAnswer === question.correctIndex;

                        return (
                          <div
                            className="rounded-[1.25rem] border border-slate-200 bg-slate-50 p-4"
                            key={`result-${id}-${index}`}
                          >
                            <p className="text-sm font-medium text-slate-900">
                              Question {index + 1}
                            </p>
                            <p className="mt-1 text-sm text-slate-700">{question.prompt}</p>
                            <div
                              className={cn(
                                "mt-3 rounded-[0.95rem] border px-3 py-3 text-sm",
                                isCorrect
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                  : "border-amber-200 bg-amber-50 text-amber-800",
                              )}
                            >
                              {isCorrect
                                ? "Correct answer selected."
                                : `Your answer: ${selectedAnswer !== undefined ? question.options[selectedAnswer] : "Not answered"}.`}
                              {" "}
                              Correct answer: {question.options[question.correctIndex]}.
                            </div>
                            <p className="mt-2 text-sm text-slate-600">
                              {question.explanation}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-slate-50/80 px-5 py-4 sm:px-7">
                    <Button
                      className="h-11 rounded-full border border-slate-200 bg-white px-5 text-slate-700 transition hover:bg-slate-100"
                      onClick={handleRetakeExam}
                      type="button"
                      variant="ghost"
                    >
                      Retake exam
                    </Button>
                    <Button
                      className="h-11 rounded-full bg-slate-950 px-5 text-white transition hover:bg-slate-800"
                      onClick={() => setIsExamOpen(false)}
                      type="button"
                    >
                      Done
                    </Button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </SectionFrame>
  );
}

function CodingPracticeSection({
  coding,
  id,
  selected,
}: {
  coding: PythonLessonPlayerProps["topic"]["lesson"]["codingPractice"];
  id: string;
  selected?: boolean;
}) {
  const [code, setCode] = useState(coding.starterCode);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);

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
          stdin: "",
        }),
      });
      const payload = (await response.json()) as {
        error?: string;
        output?: string;
      };

      if (!response.ok) {
        setError(payload.error ?? "Python execution failed.");
        return;
      }

      setOutput(payload.output ?? "");
    } catch {
      setError("Python execution is unavailable right now.");
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <SectionFrame
      id={id}
      selected={selected}
      title="Coding Practice"
    >
      <div className="rounded-[1.3rem] border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm leading-relaxed text-slate-700">{coding.prompt}</p>
        <div className="mt-4 rounded-[1rem] border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
            Expected Output
          </p>
          <pre className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
            {coding.expectedOutput}
          </pre>
        </div>
        <div className="mt-4 rounded-[1rem] border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
            Hints
          </p>
          <ul className="mt-2 grid gap-2 text-sm text-slate-700">
            {coding.hints.map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ul>
        </div>
      </div>

      <textarea
        className="mt-4 min-h-[240px] w-full rounded-[1.25rem] border border-slate-200 bg-slate-950 px-4 py-4 font-mono text-sm leading-relaxed text-slate-100 outline-none transition focus:border-slate-500"
        onChange={(event) => setCode(event.target.value)}
        value={code}
      />

      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          className="h-11 rounded-full bg-slate-950 px-5 text-white transition hover:bg-slate-800"
          disabled={isRunning}
          onClick={() => void handleRun()}
          type="button"
        >
          {isRunning ? "Running..." : "Run Python"}
        </Button>
        <Button
          asChild
          className="h-11 rounded-full border border-slate-200 bg-white px-5 text-slate-700 transition hover:bg-slate-100"
          variant="ghost"
        >
          <Link href="/codevx">
            <Code2 className="mr-2 h-4 w-4" />
            Open Code Playground
          </Link>
        </Button>
      </div>

      <div className="mt-4 rounded-[1.25rem] border border-slate-200 bg-slate-950 p-4 text-slate-100">
        <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Output</p>
        <pre className="mt-2 whitespace-pre-wrap text-sm">
          {output || error || "Run the coding practice to see output here."}
        </pre>
      </div>
    </SectionFrame>
  );
}

function FlyoutSectionLink({
  currentTopicId,
  onSelect,
  section,
  topicId,
}: {
  currentTopicId: string;
  onSelect: () => void;
  section: TopicSectionItem;
  topicId: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const Icon = readSectionIcon(section.kind);
  const href = getTopicSectionHref(topicId, section.kind);
  const targetPath = `/lessons/${topicId}`;

  if (section.state === "locked") {
    return (
      <div className="flex items-center gap-3 rounded-[0.95rem] px-3 py-2 text-sm text-slate-400">
        <Lock className="h-3.5 w-3.5 text-slate-400" />
        <span>{section.label}</span>
      </div>
    );
  }

  return (
    <Link
      className="flex items-center gap-3 rounded-[0.95rem] px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-slate-950"
      href={href}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        if (
          topicId === currentTopicId &&
          event.button === 0 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey
        ) {
          event.preventDefault();
          onSelect();

          requestAnimationFrame(() => {
            const sectionElement = document.getElementById(section.kind);
            sectionElement?.scrollIntoView({ behavior: "smooth", block: "start" });
          });

          if (pathname?.startsWith("/lessons/")) {
            window.history.replaceState(window.history.state, "", href);
          }

          return;
        }

        onSelect();
      }}
      onFocus={() => router.prefetch(targetPath)}
      onMouseEnter={() => router.prefetch(targetPath)}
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

function TopicStateGlyph({ status }: { status: MockTopic["status"] }) {
  if (status === "completed") {
    return <CircleCheckBig className="mt-0.5 h-4 w-4 text-slate-900" />;
  }

  if (status === "current") {
    return <span className="mt-1 h-3 w-3 rounded-full border-2 border-slate-900" />;
  }

  if (status === "next") {
    return <span className="mt-1 h-3 w-3 rounded-full border-2 border-slate-400" />;
  }

  return <Lock className="mt-0.5 h-3.5 w-3.5 text-slate-400" />;
}

function readSectionIcon(kind: TopicSectionKind) {
  switch (kind) {
    case "class":
      return MonitorPlay;
    case "slides":
      return PanelsTopLeft;
    case "reading":
      return FileText;
    case "mcq":
    case "quiz-a":
    case "quiz-b":
    case "daily-quiz":
      return NotebookTabs;
    case "coding":
      return Code2;
    default:
      return BookOpen;
  }
}
