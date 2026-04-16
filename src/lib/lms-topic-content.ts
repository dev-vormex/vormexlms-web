type UnknownRecord = Record<string, unknown>;

export type StructuredTopicTemplate = "python_topic" | "structured_topic";

export type StructuredTopicVideoSection = {
  bunnyId: string | null;
  description: string | null;
  durationMinutes: number | null;
  highlights: string[];
  title: string;
  videoUrl: string | null;
  why: string | null;
};

export type StructuredTopicDeckSlide = {
  caption: string | null;
  title: string;
};

export type StructuredTopicDeck = {
  embedUrl: string | null;
  slides: StructuredTopicDeckSlide[];
  title: string;
};

export type StructuredTopicReadingSection = {
  bullets: string[];
  codeSample: string | null;
  paragraphs: string[];
  ppt: StructuredTopicDeck | null;
  summary: string | null;
  title: string;
};

export type StructuredTopicMcqQuestion = {
  answerIndex: number;
  explanation: string | null;
  options: string[];
  prompt: string;
};

export type StructuredTopicMcqSection = {
  concept: string | null;
  passPercentage: number;
  questions: StructuredTopicMcqQuestion[];
  title: string;
};

export type StructuredTopicCodingSection = {
  expectedOutput: string | null;
  hints: string[];
  prompt: string;
  starterCode: string;
  stdin: string;
  title: string;
};

export type StructuredTopicContent = {
  learning: {
    concept: StructuredTopicVideoSection | null;
    deepDive: StructuredTopicReadingSection | null;
    walkthrough: StructuredTopicVideoSection | null;
  };
  objective: string | null;
  overview: string | null;
  practice: {
    coding: StructuredTopicCodingSection | null;
    mcq: StructuredTopicMcqSection | null;
  };
  tags: string[];
  template: StructuredTopicTemplate;
};

export function isStructuredTopicContent(content: unknown) {
  return parseStructuredTopicContent(content) !== null;
}

export function parseStructuredTopicContent(
  content: unknown,
): StructuredTopicContent | null {
  const root = asRecord(content);

  if (!root) {
    return null;
  }

  const template = readTemplate(root.template);

  if (!template) {
    return null;
  }

  const learning = asRecord(root.learning);
  const practice = asRecord(root.practice);
  const resources = asRecord(root.resources);
  const deepDive = asRecord(learning?.deepDive);

  return {
    template,
    objective: readString(root.objective),
    overview: readString(root.overview),
    tags: readStringArray(root.tags),
    learning: {
      concept: parseVideoSection(asRecord(learning?.concept), "Concept"),
      deepDive: parseReadingSection(
        deepDive,
        asRecord(deepDive?.ppt) ?? asRecord(resources?.ppt),
      ),
      walkthrough: parseVideoSection(
        asRecord(learning?.walkthrough),
        "Coding Walkthrough",
      ),
    },
    practice: {
      mcq: parseMcqSection(asRecord(practice?.mcq)),
      coding: parseCodingSection(asRecord(practice?.coding)),
    },
  };
}

function parseVideoSection(
  value: UnknownRecord | null,
  fallbackTitle: string,
): StructuredTopicVideoSection | null {
  if (!value) {
    return null;
  }

  return {
    title: readString(value.title) ?? fallbackTitle,
    description: readString(value.description) ?? readString(value.summary),
    durationMinutes: readNumber(value.durationMinutes),
    bunnyId: readString(value.bunnyId),
    videoUrl: readString(value.videoUrl),
    why: readString(value.why),
    highlights: readStringArray(value.highlights),
  };
}

function parseReadingSection(
  value: UnknownRecord | null,
  pptValue: UnknownRecord | null,
): StructuredTopicReadingSection | null {
  if (!value && !pptValue) {
    return null;
  }

  return {
    title: readString(value?.title) ?? "Deep Dive",
    summary: readString(value?.summary),
    paragraphs: readStringArray(value?.paragraphs),
    bullets: readStringArray(value?.bullets),
    codeSample: readString(value?.codeSample),
    ppt: parseDeck(pptValue),
  };
}

function parseDeck(value: UnknownRecord | null): StructuredTopicDeck | null {
  if (!value) {
    return null;
  }

  const slidesValue = Array.isArray(value.slides) ? value.slides : [];
  const slides = slidesValue
    .map((slide) => asRecord(slide))
    .filter((slide): slide is UnknownRecord => Boolean(slide))
    .map((slide, index) => ({
      title: readString(slide.title) ?? `Slide ${index + 1}`,
      caption: readString(slide.caption),
    }));

  return {
    title: readString(value.title) ?? "Presentation Deck",
    embedUrl: readString(value.embedUrl),
    slides,
  };
}

function parseMcqSection(value: UnknownRecord | null): StructuredTopicMcqSection | null {
  if (!value) {
    return null;
  }

  const questionsValue = Array.isArray(value.questions) ? value.questions : [];
  const questions = questionsValue
    .map((question) => asRecord(question))
    .filter((question): question is UnknownRecord => Boolean(question))
    .map((question) => ({
      prompt: readString(question.prompt) ?? "Untitled question",
      options: readStringArray(question.options),
      answerIndex:
        typeof question.answerIndex === "number" && Number.isInteger(question.answerIndex)
          ? question.answerIndex
          : 0,
      explanation: readString(question.explanation),
    }))
    .filter((question) => question.options.length > 0);

  return {
    title: readString(value.title) ?? "Practice Check",
    concept: readString(value.concept),
    passPercentage: clampPercentage(readNumber(value.passPercentage) ?? 70),
    questions,
  };
}

function parseCodingSection(
  value: UnknownRecord | null,
): StructuredTopicCodingSection | null {
  if (!value) {
    return null;
  }

  return {
    title: readString(value.title) ?? "Coding Sandbox",
    prompt: readString(value.prompt) ?? "Solve the challenge and run the program.",
    starterCode:
      readString(value.starterCode) ?? 'print("Start coding")',
    stdin: readString(value.stdin) ?? "",
    expectedOutput: readString(value.expectedOutput),
    hints: readStringArray(value.hints),
  };
}

function clampPercentage(value: number) {
  return Math.max(0, Math.min(100, value));
}

function readTemplate(value: unknown): StructuredTopicTemplate | null {
  if (value === "python_topic" || value === "structured_topic") {
    return value;
  }

  return null;
}

function asRecord(value: unknown): UnknownRecord | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as UnknownRecord;
}

function readNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function readString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function readStringArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0);
}
