import type { ReactNode } from "react";

import { StructuredTopicPlayer } from "@/components/lms/structured-topic-player";
import { parseStructuredTopicContent } from "@/lib/lms-topic-content";

type LessonContentProps = {
  content: unknown;
};

type LessonBlock = {
  type?: string;
  value?: unknown;
};

export function LessonContent({ content }: LessonContentProps) {
  const structuredTopic = parseStructuredTopicContent(content);

  if (structuredTopic) {
    return <StructuredTopicPlayer content={structuredTopic} />;
  }

  const blocks = readBlocks(content);

  if (blocks.length === 0) {
    return (
      <div className="rounded-[1.65rem] border border-dashed border-white/14 bg-slate-950/26 p-6">
        <p className="text-sm leading-relaxed text-white/66">
          No lesson content is available yet for this entry.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {blocks.map((block, index) => (
        <BlockRenderer
          block={block}
          key={`${block.type ?? "block"}-${index}`}
        />
      ))}
    </div>
  );
}

function BlockRenderer({ block }: { block: LessonBlock }) {
  switch (block.type) {
    case "heading":
      return <h2 className="text-2xl text-white sm:text-3xl">{readString(block.value)}</h2>;
    case "paragraph":
      return (
        <p className="text-base leading-relaxed text-white/76">
          {readString(block.value)}
        </p>
      );
    case "video": {
      const url = readString(block.value);

      return (
        <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/30 p-5">
          <p className="text-xs uppercase tracking-[0.28em] text-white/45">
            Video Resource
          </p>
          <a
            className="mt-3 inline-flex text-sm text-cyan-100 transition hover:text-white"
            href={url}
            rel="noreferrer"
            target="_blank"
          >
            {url}
          </a>
        </div>
      );
    }
    case "list": {
      const items = Array.isArray(block.value) ? block.value : [];

      return (
        <ul className="space-y-3 pl-5 text-base leading-relaxed text-white/76">
          {items.map((item, index) => (
            <li
              className="list-disc"
              key={index}
            >
              {readString(item)}
            </li>
          ))}
        </ul>
      );
    }
    case "quote":
      return (
        <blockquote className="rounded-[1.65rem] border border-white/10 bg-white/7 p-6 text-lg leading-relaxed text-white/82">
          {readString(block.value)}
        </blockquote>
      );
    case "code":
      return (
        <pre className="overflow-x-auto rounded-[1.65rem] border border-white/10 bg-slate-950/45 p-5 text-sm text-white/82">
          <code>{readString(block.value)}</code>
        </pre>
      );
    default:
      return (
        <GenericBlock>
          <p className="text-base leading-relaxed text-white/76">
            {readString(block.value)}
          </p>
        </GenericBlock>
      );
  }
}

function GenericBlock({ children }: { children: ReactNode }) {
  return <div className="rounded-[1.65rem] border border-white/10 bg-white/5 p-5">{children}</div>;
}

function readBlocks(content: unknown) {
  if (!content || typeof content !== "object") {
    return [];
  }

  const blocks = (content as { blocks?: unknown }).blocks;

  if (!Array.isArray(blocks)) {
    return [];
  }

  return blocks.filter(
    (block): block is LessonBlock => Boolean(block) && typeof block === "object",
  );
}

function readString(value: unknown) {
  return typeof value === "string" ? value : "";
}
