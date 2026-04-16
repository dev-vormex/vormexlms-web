"use client";

import { useRouter } from "next/navigation";
import MonacoEditor from "@monaco-editor/react";
import type { BeforeMount, Monaco } from "@monaco-editor/react";
import type { editor, languages, Position } from "monaco-editor";
import {
  ArrowLeft,
  ChevronDown,
  FileCode2,
  GripVertical,
  Laptop,
  Play,
  RefreshCcw,
  Settings2,
  Smartphone,
  X,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const monacoLoadingFallback = (
  <div className="flex h-full min-h-[420px] items-center justify-center bg-[#0f172a] text-sm text-slate-400">
    Loading editor...
  </div>
);

const markupSnippetTags = [
  "a",
  "abbr",
  "address",
  "article",
  "aside",
  "audio",
  "b",
  "body",
  "button",
  "canvas",
  "code",
  "dialog",
  "div",
  "em",
  "figcaption",
  "figure",
  "footer",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "head",
  "header",
  "html",
  "label",
  "li",
  "main",
  "nav",
  "option",
  "ol",
  "p",
  "script",
  "section",
  "select",
  "small",
  "span",
  "strong",
  "style",
  "svg",
  "table",
  "tbody",
  "td",
  "template",
  "textarea",
  "th",
  "thead",
  "title",
  "tr",
  "ul",
  "video",
] as const;

const htmlVoidTags = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

const markupSnippetLanguages = [
  "html",
  "javascript",
  "typescript",
  "javascriptreact",
  "typescriptreact",
] as const;

let markupSnippetProvidersRegistered = false;

type CodeVXWorkspaceProps = {
  className?: string;
  initialLanguage?: LanguageId;
  mode?: "embedded" | "standalone";
  userEmail: string | null;
};

type LanguageId =
  | "webdev"
  | "c"
  | "cpp"
  | "python"
  | "java"
  | "javascript"
  | "sql"
  | "typescript"
  | "go"
  | "rust"
  | "php"
  | "csharp";

type WebFileId = "html" | "css" | "js";
type SingleLanguageId = Exclude<LanguageId, "webdev">;

type SingleLanguageConfig = {
  filename: string;
  id: SingleLanguageId;
  label: string;
  starterCode: string;
};

type WebLanguageConfig = {
  files: Record<WebFileId, { label: string; starterCode: string }>;
  id: "webdev";
  label: string;
};

type LanguageConfig = SingleLanguageConfig | WebLanguageConfig;

type EditorSettings = {
  fontSize: number;
  lineNumbers: boolean;
  minimap: boolean;
  wordWrap: "off" | "on";
};

type PreviewLog = {
  level: "error" | "log" | "warn";
  message: string;
};

type PreviewSettings = {
  height: number;
  inspect: boolean;
  mode: "responsive" | "fixed";
  showConsole: boolean;
  width: number;
};

type PreviewPreset = {
  height: number;
  label: string;
  width: number;
};

type RuntimeExecutionState = {
  output: string;
  status: "error" | "idle" | "running" | "success";
};

const languageCatalog: LanguageConfig[] = [
  {
    id: "webdev",
    label: "Web",
    files: {
      html: {
        label: "HTML",
        starterCode: `<!DOCTYPE html>
<html>
  <head></head>
  <body>
    Your code goes here
  </body>
</html>`,
      },
      css: {
        label: "CSS",
        starterCode: `body {
  margin: 0;
  font-family: Arial, sans-serif;
  padding: 16px;
}`,
      },
      js: {
        label: "JAVASCRIPT",
        starterCode: `console.log("Preview ready");`,
      },
    },
  },
  {
    id: "python",
    label: "Python",
    filename: "main.py",
    starterCode: `print("Your code goes here")`,
  },
  {
    id: "c",
    label: "C",
    filename: "main.c",
    starterCode: `#include <stdio.h>

int main(void) {
  printf("Your code goes here\\n");
  return 0;
}`,
  },
  {
    id: "cpp",
    label: "C++",
    filename: "main.cpp",
    starterCode: `#include <iostream>

int main() {
  std::cout << "Your code goes here" << std::endl;
  return 0;
}`,
  },
  {
    id: "java",
    label: "Java",
    filename: "Main.java",
    starterCode: `class Main {
  public static void main(String[] args) {
    System.out.println("Your code goes here");
  }
}`,
  },
  {
    id: "javascript",
    label: "JavaScript",
    filename: "app.js",
    starterCode: `document.body.textContent = "Your code goes here";`,
  },
  {
    id: "sql",
    label: "SQL",
    filename: "query.sql",
    starterCode: `SELECT 'Your code goes here' AS output;`,
  },
  {
    id: "typescript",
    label: "TypeScript",
    filename: "app.ts",
    starterCode: `console.log("Your code goes here");`,
  },
  {
    id: "go",
    label: "Go",
    filename: "main.go",
    starterCode: `package main

import "fmt"

func main() {
  fmt.Println("Your code goes here")
}`,
  },
  {
    id: "rust",
    label: "Rust",
    filename: "main.rs",
    starterCode: `fn main() {
    println!("Your code goes here");
}`,
  },
  {
    id: "php",
    label: "PHP",
    filename: "index.php",
    starterCode: `<?php
echo "Your code goes here";`,
  },
  {
    id: "csharp",
    label: "C#",
    filename: "Program.cs",
    starterCode: `using System;

class Program
{
    static void Main()
    {
        Console.WriteLine("Your code goes here");
    }
}`,
  },
];

const webFileOrder: WebFileId[] = ["html", "css", "js"];

const singleLanguageCatalog = languageCatalog.filter(
  (language): language is SingleLanguageConfig => language.id !== "webdev",
);

const webLanguage = languageCatalog.find(
  (language): language is WebLanguageConfig => language.id === "webdev",
);

if (!webLanguage) {
  throw new Error("CodeVX requires a Web starter configuration.");
}

const defaultWebFiles = webLanguage.files;
const defaultEditorSettings: EditorSettings = {
  fontSize: 13,
  lineNumbers: true,
  minimap: false,
  wordWrap: "off",
};
const previewPresets: PreviewPreset[] = [
  { label: "Extra Small (<576)", width: 320, height: 480 },
  { label: "Small (≥576)", width: 576, height: 720 },
  { label: "Medium (≥768)", width: 768, height: 960 },
  { label: "Large (≥992)", width: 992, height: 900 },
  { label: "Extra Large (≥1200)", width: 1200, height: 900 },
];
const laptopPreviewPreset = {
  height: 900,
  width: 1200,
};
const mobilePreviewPreset = {
  height: 844,
  width: 390,
};
const defaultPreviewSettings: PreviewSettings = {
  inspect: false,
  mode: "responsive",
  showConsole: false,
  width: 1280,
  height: 900,
};

const singleLanguageLookup = Object.fromEntries(
  singleLanguageCatalog.map((language) => [language.id, language]),
) as Record<SingleLanguageId, SingleLanguageConfig>;

function createInitialSingleDrafts() {
  return Object.fromEntries(
    singleLanguageCatalog.map((language) => [language.id, language.starterCode]),
  ) as Record<SingleLanguageId, string>;
}

function createInitialSingleInputs() {
  return Object.fromEntries(
    singleLanguageCatalog.map((language) => [language.id, ""]),
  ) as Record<SingleLanguageId, string>;
}

function createInitialSingleExecutionStates() {
  return Object.fromEntries(
    singleLanguageCatalog.map((language) => [
      language.id,
      {
        output: "",
        status: "idle",
      } satisfies RuntimeExecutionState,
    ]),
  ) as Record<SingleLanguageId, RuntimeExecutionState>;
}

function getEditorLanguage(language: LanguageId, activeFile: WebFileId) {
  if (language === "webdev") {
    if (activeFile === "html") {
      return "html";
    }

    if (activeFile === "css") {
      return "css";
    }

    return "javascript";
  }

  if (language === "typescript") {
    return "typescript";
  }

  return language;
}

function getEditorPath(language: LanguageId, activeFile: WebFileId) {
  if (language === "webdev") {
    return `file:///workspace/${activeFile}.${activeFile === "js" ? "js" : activeFile}`;
  }

  return `file:///workspace/${singleLanguageLookup[language].filename}`;
}

function getMarkupSuggestionContext(linePrefix: string, languageId: string) {
  if (/<\/[\w-]*$/.test(linePrefix)) {
    return null;
  }

  const openTagMatch = linePrefix.match(/<([\w-]*)$/);

  if (!openTagMatch) {
    return null;
  }

  const typedTag = openTagMatch[1]?.toLowerCase() ?? "";

  if (languageId !== "html") {
    const beforeTag = linePrefix.slice(0, openTagMatch.index ?? 0).trimEnd();
    const looksLikeMarkupContext =
      beforeTag.length === 0 ||
      /\breturn$/.test(beforeTag) ||
      /=>$/.test(beforeTag) ||
      /&&$/.test(beforeTag) ||
      /\|\|$/.test(beforeTag) ||
      /[=(:,[{]$/.test(beforeTag);

    if (!looksLikeMarkupContext) {
      return null;
    }
  }

  return { typedTag };
}

const configureEditorBeforeMount: BeforeMount = (monaco: Monaco) => {
  monaco.editor.defineTheme("codevx-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#0f172a",
      "editor.foreground": "#e2e8f0",
      "editor.lineHighlightBackground": "#0f172a",
      "editorCursor.foreground": "#38bdf8",
      "editor.selectionBackground": "#1e293b",
      "editor.inactiveSelectionBackground": "#172554",
      "editorLineNumber.foreground": "#64748b",
      "editorLineNumber.activeForeground": "#cbd5e1",
      "editorIndentGuide.background1": "#1e293b",
      "editorSuggestWidget.background": "#111827",
      "editorSuggestWidget.border": "#334155",
      "editorSuggestWidget.foreground": "#e2e8f0",
      "editorSuggestWidget.selectedBackground": "#1e293b",
      "editorHoverWidget.background": "#111827",
      "editorHoverWidget.border": "#334155",
    },
  });

  monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
    allowJs: true,
    allowNonTsExtensions: true,
    target: monaco.languages.typescript.ScriptTarget.ES2020,
  });
  monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
    allowNonTsExtensions: true,
    target: monaco.languages.typescript.ScriptTarget.ES2020,
  });
  monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: false,
    noSyntaxValidation: false,
  });
  monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: false,
    noSyntaxValidation: false,
  });

  if (!markupSnippetProvidersRegistered) {
    for (const languageId of markupSnippetLanguages) {
      const markupSnippetCompletionProvider: languages.CompletionItemProvider = {
        triggerCharacters: ["<"],
        provideCompletionItems(
          model: editor.ITextModel,
          position: Position,
        ) {
          const currentLine = model.getValueInRange({
            startColumn: 1,
            startLineNumber: position.lineNumber,
            endColumn: position.column,
            endLineNumber: position.lineNumber,
          });
          const context = getMarkupSuggestionContext(currentLine, languageId);

          if (!context) {
            return { suggestions: [] };
          }

          const replaceStartColumn = position.column - context.typedTag.length;
          const range = new monaco.Range(
            position.lineNumber,
            replaceStartColumn,
            position.lineNumber,
            position.column,
          );

          return {
            suggestions: markupSnippetTags
              .filter((tag) => tag.startsWith(context.typedTag))
              .map((tag) => ({
                detail:
                  languageId === "html"
                    ? "paired HTML tag"
                    : "paired markup snippet",
                documentation: `Insert <${tag}></${tag}>`,
                insertText: htmlVoidTags.has(tag)
                  ? `${tag} $0`
                  : `${tag}>$0</${tag}>`,
                insertTextRules:
                  monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                kind: monaco.languages.CompletionItemKind.Snippet,
                label: tag,
                range,
                sortText: `0-${tag}`,
              })),
          };
        },
      };

      monaco.languages.registerCompletionItemProvider(
        languageId,
        markupSnippetCompletionProvider,
      );
    }

    markupSnippetProvidersRegistered = true;
  }
};

export function CodeVXWorkspace({
  className,
  initialLanguage = "webdev",
  mode = "standalone",
  userEmail,
}: CodeVXWorkspaceProps) {
  const router = useRouter();
  const [selectedLanguage, setSelectedLanguage] =
    useState<LanguageId>(initialLanguage);
  const [activeWebFile, setActiveWebFile] = useState<WebFileId>("html");
  const [webDrafts, setWebDrafts] = useState<Record<WebFileId, string>>({
    html: defaultWebFiles.html.starterCode,
    css: defaultWebFiles.css.starterCode,
    js: defaultWebFiles.js.starterCode,
  });
  const [singleDrafts, setSingleDrafts] = useState(createInitialSingleDrafts);
  const [executedWebDrafts, setExecutedWebDrafts] = useState<Record<WebFileId, string>>({
    html: defaultWebFiles.html.starterCode,
    css: defaultWebFiles.css.starterCode,
    js: defaultWebFiles.js.starterCode,
  });
  const [executedSingleDrafts, setExecutedSingleDrafts] =
    useState(createInitialSingleDrafts);
  const [singleExecutionStates, setSingleExecutionStates] =
    useState(createInitialSingleExecutionStates);
  const [singleInputs, setSingleInputs] = useState(createInitialSingleInputs);
  const [isResizingPanels, setIsResizingPanels] = useState(false);
  const [isResizingRuntimePanels, setIsResizingRuntimePanels] = useState(false);
  const [isWideLayout, setIsWideLayout] = useState(false);
  const [isEditorSettingsOpen, setIsEditorSettingsOpen] = useState(false);
  const [previewPaneRatio, setPreviewPaneRatio] = useState(38);
  const [runtimeInputHeight, setRuntimeInputHeight] = useState(220);
  const [previewSettings, setPreviewSettings] =
    useState<PreviewSettings>(defaultPreviewSettings);
  const [previewSurfaceSize, setPreviewSurfaceSize] = useState({
    height: 0,
    width: 0,
  });
  const [runtimeLogs, setRuntimeLogs] = useState<PreviewLog[]>([]);
  const [editorSettings, setEditorSettings] =
    useState<EditorSettings>(defaultEditorSettings);

  const workspaceRef = useRef<HTMLDivElement>(null);
  const previewSurfaceRef = useRef<HTMLDivElement>(null);
  const runtimePanelRef = useRef<HTMLDivElement>(null);

  const activeSingleConfig =
    selectedLanguage === "webdev" ? null : singleLanguageLookup[selectedLanguage];
  const supportsBrowserPreview =
    selectedLanguage === "webdev" || selectedLanguage === "javascript";
  const supportsRuntimeExecution =
    selectedLanguage !== "webdev" && selectedLanguage !== "javascript";
  const currentEditorValue =
    selectedLanguage === "webdev"
      ? webDrafts[activeWebFile]
      : singleDrafts[selectedLanguage];
  const currentRuntimeInput =
    selectedLanguage === "webdev" ? "" : singleInputs[selectedLanguage];
  const currentRuntimeState =
    selectedLanguage === "webdev"
      ? null
      : singleExecutionStates[selectedLanguage];
  const currentEditorLanguage = getEditorLanguage(selectedLanguage, activeWebFile);
  const currentEditorPath = getEditorPath(selectedLanguage, activeWebFile);
  const previewDocument =
    selectedLanguage === "webdev"
      ? createWebPreviewDocument(executedWebDrafts)
      : selectedLanguage === "javascript"
        ? createJavaScriptPreviewDocument(executedSingleDrafts.javascript)
        : null;
  const previewPadding = 32;
  const previewScale =
    previewSettings.mode === "fixed" &&
    previewSurfaceSize.width > 0 &&
    previewSurfaceSize.height > 0
      ? Math.min(
          Math.max((previewSurfaceSize.width - previewPadding) / previewSettings.width, 0.1),
          Math.max(
            (previewSurfaceSize.height - previewPadding) / previewSettings.height,
            0.1,
          ),
          1,
        )
      : 1;
  const scaledPreviewWidth = previewSettings.width * previewScale;
  const scaledPreviewHeight = previewSettings.height * previewScale;
  const inspectLabel =
    previewSettings.mode === "responsive"
      ? `Responsive ${Math.round(previewSurfaceSize.width)} x ${Math.round(previewSurfaceSize.height)}`
      : `${previewSettings.width} x ${previewSettings.height} @ ${Math.round(previewScale * 100)}%`;
  const showWideWorkspace = isWideLayout;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1280px)");

    const syncLayoutMode = () => {
      setIsWideLayout(mediaQuery.matches);
    };

    syncLayoutMode();
    mediaQuery.addEventListener("change", syncLayoutMode);

    return () => {
      mediaQuery.removeEventListener("change", syncLayoutMode);
    };
  }, []);

  useEffect(() => {
    if (!isResizingPanels) {
      return;
    }

    function stopResizing() {
      setIsResizingPanels(false);
    }

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("blur", stopResizing);
    window.addEventListener("pointerup", stopResizing);
    window.addEventListener("pointercancel", stopResizing);

    return () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("blur", stopResizing);
      window.removeEventListener("pointerup", stopResizing);
      window.removeEventListener("pointercancel", stopResizing);
    };
  }, [isResizingPanels]);

  useEffect(() => {
    if (!isResizingRuntimePanels) {
      return;
    }

    function stopRuntimeResizing() {
      setIsResizingRuntimePanels(false);
    }

    document.body.style.cursor = "row-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("blur", stopRuntimeResizing);
    window.addEventListener("pointerup", stopRuntimeResizing);
    window.addEventListener("pointercancel", stopRuntimeResizing);

    return () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("blur", stopRuntimeResizing);
      window.removeEventListener("pointerup", stopRuntimeResizing);
      window.removeEventListener("pointercancel", stopRuntimeResizing);
    };
  }, [isResizingRuntimePanels]);

  useEffect(() => {
    const previewSurface = previewSurfaceRef.current;

    if (!previewSurface || typeof ResizeObserver === "undefined") {
      return;
    }

    const syncPreviewSurfaceSize = () => {
      setPreviewSurfaceSize({
        height: previewSurface.clientHeight,
        width: previewSurface.clientWidth,
      });
    };

    syncPreviewSurfaceSize();

    const observer = new ResizeObserver(() => {
      syncPreviewSurfaceSize();
    });

    observer.observe(previewSurface);

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    function handlePreviewMessage(event: MessageEvent) {
      const payload = event.data;

      if (
        !payload ||
        payload.source !== "codevx-preview" ||
        !Array.isArray(payload.logs)
      ) {
        return;
      }

      setRuntimeLogs(
        payload.logs
          .map((entry: unknown): PreviewLog | null => {
            if (!entry || typeof entry !== "object") {
              return null;
            }

            const candidate = entry as Record<string, unknown>;

            if (
              typeof candidate.message !== "string" ||
              !["log", "warn", "error"].includes(String(candidate.level))
            ) {
              return null;
            }

            return {
              level: candidate.level as PreviewLog["level"],
              message: candidate.message,
            };
          })
          .filter((entry: PreviewLog | null): entry is PreviewLog => Boolean(entry)),
      );
    }

    window.addEventListener("message", handlePreviewMessage);

    return () => {
      window.removeEventListener("message", handlePreviewMessage);
    };
  }, []);

  function updatePreviewPaneRatio(clientX: number) {
    const workspace = workspaceRef.current;

    if (!workspace) {
      return;
    }

    const bounds = workspace.getBoundingClientRect();
    const minEditorWidth = 420;
    const minPreviewWidth = 360;
    const handleWidth = 14;
    const nextEditorWidth = Math.min(
      Math.max(clientX - bounds.left, minEditorWidth),
      bounds.width - minPreviewWidth - handleWidth,
    );
    const nextPreviewWidth = bounds.width - nextEditorWidth - handleWidth;

    setPreviewPaneRatio((nextPreviewWidth / bounds.width) * 100);
  }

  function handleResizePointerDown(clientX: number) {
    updatePreviewPaneRatio(clientX);
    setIsResizingPanels(true);
  }

  function handleResizePointerMove(clientX: number) {
    if (!isResizingPanels || !isWideLayout) {
      return;
    }

    updatePreviewPaneRatio(clientX);
  }

  function stopResizingPanels() {
    setIsResizingPanels(false);
  }

  function updateRuntimeInputPaneRatio(clientY: number) {
    const runtimePanel = runtimePanelRef.current;

    if (!runtimePanel) {
      return;
    }

    const bounds = runtimePanel.getBoundingClientRect();
    const minOutputHeight = 180;
    const minInputHeight = 140;
    const handleHeight = 12;
    const nextOutputHeight = Math.min(
      Math.max(clientY - bounds.top, minOutputHeight),
      bounds.height - minInputHeight - handleHeight,
    );
    const nextInputHeight = bounds.height - nextOutputHeight - handleHeight;

    setRuntimeInputHeight(nextInputHeight);
  }

  function handleRuntimeResizePointerDown(clientY: number) {
    updateRuntimeInputPaneRatio(clientY);
    setIsResizingRuntimePanels(true);
  }

  function handleRuntimeResizePointerMove(clientY: number) {
    if (!isResizingRuntimePanels) {
      return;
    }

    updateRuntimeInputPaneRatio(clientY);
  }

  function stopRuntimeResizingPanels() {
    setIsResizingRuntimePanels(false);
  }

  function applyResponsivePreview() {
    setPreviewSettings((current) => ({
      ...current,
      ...defaultPreviewSettings,
      inspect: current.inspect,
      showConsole: current.showConsole,
    }));
  }

  function applyFixedPreview(width: number, height: number) {
    setPreviewSettings((current) => ({
      ...current,
      mode: "fixed",
      width,
      height,
    }));
  }

  const isLaptopPreviewActive =
    previewSettings.mode === "fixed" &&
    previewSettings.width === laptopPreviewPreset.width &&
    previewSettings.height === laptopPreviewPreset.height;
  const isMobilePreviewActive =
    previewSettings.mode === "fixed" &&
    previewSettings.width === mobilePreviewPreset.width &&
    previewSettings.height === mobilePreviewPreset.height;
  const isRunningCode =
    supportsRuntimeExecution && currentRuntimeState?.status === "running";

  function handleEditorValueChange(nextValue: string | undefined) {
    updateEditorDraft(nextValue ?? "");
  }

  function updateEditorDraft(nextValue: string) {
    if (selectedLanguage === "webdev") {
      setWebDrafts((currentDrafts) => ({
        ...currentDrafts,
        [activeWebFile]: nextValue,
      }));
      return;
    }

    setSingleDrafts((currentDrafts) => ({
      ...currentDrafts,
      [selectedLanguage]: nextValue,
    }));
  }

  function handleLanguageChange(event: ChangeEvent<HTMLSelectElement>) {
    setSelectedLanguage(event.target.value as LanguageId);
  }

  function handleRuntimeInputChange(event: ChangeEvent<HTMLTextAreaElement>) {
    if (selectedLanguage === "webdev") {
      return;
    }

    setSingleInputs((currentInputs) => ({
      ...currentInputs,
      [selectedLanguage]: event.target.value,
    }));
  }

  async function handleRunCode() {
    setRuntimeLogs([]);

    if (selectedLanguage === "webdev") {
      setExecutedWebDrafts(webDrafts);
      return;
    }

    if (selectedLanguage === "javascript") {
      setExecutedSingleDrafts((currentDrafts) => ({
        ...currentDrafts,
        [selectedLanguage]: singleDrafts[selectedLanguage],
      }));
      return;
    }

    const languageToRun = selectedLanguage;
    const codeToRun = singleDrafts[languageToRun];
    const stdin = singleInputs[languageToRun];

    setSingleExecutionStates((currentStates) => ({
      ...currentStates,
      [languageToRun]: {
        output: "Running code...",
        status: "running",
      },
    }));
    setExecutedSingleDrafts((currentDrafts) => ({
      ...currentDrafts,
      [languageToRun]: codeToRun,
    }));

    try {
      const response = await fetch("/api/codevx/run", {
        body: JSON.stringify({
          code: codeToRun,
          language: languageToRun,
          stdin,
        }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });
      const payload = (await response.json()) as
        | { error?: string; output?: string; status?: string }
        | null;

      if (!response.ok) {
        const errorMessage =
          payload && typeof payload.error === "string"
            ? payload.error
            : "Unable to run code right now.";

        setSingleExecutionStates((currentStates) => ({
          ...currentStates,
          [languageToRun]: {
            output: errorMessage,
            status: "error",
          },
        }));
        return;
      }

      const nextOutput =
        payload && typeof payload.output === "string" && payload.output.trim().length > 0
          ? payload.output
          : "Program finished with no output.";

      setSingleExecutionStates((currentStates) => ({
        ...currentStates,
        [languageToRun]: {
          output: nextOutput,
          status: payload?.status === "success" ? "success" : "error",
        },
      }));
    } catch (error) {
      setSingleExecutionStates((currentStates) => ({
        ...currentStates,
        [languageToRun]: {
          output:
            error instanceof Error
              ? error.message
              : "Unable to run code right now.",
          status: "error",
        },
      }));
    }
  }

  function handleResetStarter() {
    setRuntimeLogs([]);

    if (selectedLanguage === "webdev") {
      const resetDrafts = {
        html: defaultWebFiles.html.starterCode,
        css: defaultWebFiles.css.starterCode,
        js: defaultWebFiles.js.starterCode,
      };

      setWebDrafts(resetDrafts);
      setExecutedWebDrafts(resetDrafts);
      setActiveWebFile("html");
      return;
    }

    const starterCode = singleLanguageLookup[selectedLanguage].starterCode;

    setSingleDrafts((currentDrafts) => ({
      ...currentDrafts,
      [selectedLanguage]: starterCode,
    }));
    setExecutedSingleDrafts((currentDrafts) => ({
      ...currentDrafts,
      [selectedLanguage]: starterCode,
    }));
    setSingleInputs((currentInputs) => ({
      ...currentInputs,
      [selectedLanguage]: "",
    }));
    setSingleExecutionStates((currentStates) => ({
      ...currentStates,
      [selectedLanguage]: {
        output: "",
        status: "idle",
      },
    }));
  }

  function handleBackNavigation() {
    if (window.history.length > 1) {
      router.back();
      return;
    }

    router.push("/dashboard");
  }

  const WorkspaceShell = mode === "standalone" ? "main" : "div";

  return (
    <>
      <WorkspaceShell
        className={cn(
          "app-theme flex flex-col overflow-hidden bg-slate-100 text-foreground",
          mode === "standalone" ? "h-[100dvh] min-h-[100dvh]" : "h-full min-h-0",
          className,
        )}
      >
        {mode === "standalone" ? (
          <header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3 shadow-[0_10px_24px_rgba(15,23,42,0.05)] backdrop-blur sm:px-5 xl:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                onClick={handleBackNavigation}
                type="button"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-sky-600">
                  CODEVX
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-3 md:flex">
                <p className="text-sm text-slate-600">{getDisplayName(userEmail)}</p>
                <Avatar className="size-9 border border-slate-200">
                  <AvatarFallback>{getInitials(userEmail)}</AvatarFallback>
                </Avatar>
              </div>

              <Avatar className="size-9 border border-slate-200 md:hidden">
                <AvatarFallback>{getInitials(userEmail)}</AvatarFallback>
              </Avatar>
            </div>
          </header>
        ) : null}

        <div
          className={cn(
            "flex min-h-0 flex-1 flex-col",
            mode === "standalone" ? "p-3 sm:p-4 xl:p-5" : "p-0",
          )}
        >
          <div
            className={cn(
              "relative grid min-h-0 flex-1",
              mode === "standalone" ? "gap-3 xl:gap-0" : "gap-0 xl:gap-0",
            )}
            ref={workspaceRef}
            style={
              showWideWorkspace
                ? {
                    gridTemplateColumns: `${100 - previewPaneRatio}fr 14px ${previewPaneRatio}fr`,
                  }
                : {
                    gridTemplateRows: "minmax(0, 1fr) minmax(320px, 0.9fr)",
                  }
            }
          >
            <section className="flex min-h-0 flex-col overflow-hidden rounded-[1.55rem] border border-slate-200 bg-white shadow-[0_20px_50px_rgba(15,23,42,0.06)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
                <div className="flex flex-wrap items-center gap-3">
                  <LanguageSelect
                    selectedLanguage={selectedLanguage}
                    onChange={handleLanguageChange}
                  />

                  {selectedLanguage === "webdev" ? (
                    <div className="flex flex-wrap gap-2">
                      {webFileOrder.map((fileId) => (
                        <FileTab
                          active={activeWebFile === fileId}
                          key={fileId}
                          label={defaultWebFiles[fileId].label}
                          onClick={() => setActiveWebFile(fileId)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs uppercase tracking-[0.22em] text-slate-500">
                      {activeSingleConfig?.filename ?? "main.txt"}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {supportsBrowserPreview ? (
                    <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 p-1 lg:flex">
                      <QuickPreviewButton
                        active={previewSettings.mode === "responsive"}
                        label="Full"
                        onClick={applyResponsivePreview}
                      />
                      <QuickPreviewButton
                        active={isLaptopPreviewActive}
                        label="Laptop"
                        onClick={() =>
                          applyFixedPreview(
                            laptopPreviewPreset.width,
                            laptopPreviewPreset.height,
                          )
                        }
                      >
                        <Laptop className="h-3.5 w-3.5" />
                      </QuickPreviewButton>
                      <QuickPreviewButton
                        active={isMobilePreviewActive}
                        label="Mobile"
                        onClick={() =>
                          applyFixedPreview(
                            mobilePreviewPreset.width,
                            mobilePreviewPreset.height,
                          )
                        }
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                      </QuickPreviewButton>
                    </div>
                  ) : null}

                  <ToolbarIconButton
                    label={supportsBrowserPreview ? "Workspace settings" : "Editor settings"}
                    onClick={() => setIsEditorSettingsOpen(true)}
                  >
                    <Settings2 className="h-4 w-4" />
                  </ToolbarIconButton>
                  <ToolbarIconButton
                    label="Reset starter"
                    onClick={handleResetStarter}
                  >
                    <RefreshCcw className="h-4 w-4" />
                  </ToolbarIconButton>
                </div>
              </div>

              <div className="flex min-h-0 flex-1 flex-col bg-[#0f172a]">
                <div className="min-h-[420px] flex-1 xl:min-h-0">
                  <MonacoEditor
                    beforeMount={configureEditorBeforeMount}
                    className="h-full"
                    height="100%"
                    keepCurrentModel
                    language={currentEditorLanguage}
                    loading={monacoLoadingFallback}
                    onChange={handleEditorValueChange}
                    options={{
                      automaticLayout: true,
                      bracketPairColorization: { enabled: true },
                      cursorBlinking: "smooth",
                      cursorSmoothCaretAnimation: "on",
                      fontFamily: "var(--font-body), monospace",
                      fontSize: editorSettings.fontSize,
                      lineHeight: Math.max(24, editorSettings.fontSize * 2),
                      lineNumbers: editorSettings.lineNumbers ? "on" : "off",
                      lineNumbersMinChars: 3,
                      minimap: { enabled: editorSettings.minimap },
                      padding: { top: 16, bottom: 16 },
                      quickSuggestions: {
                        comments: false,
                        other: true,
                        strings: true,
                      },
                      renderLineHighlight: "none",
                      scrollBeyondLastLine: false,
                      scrollbar: {
                        alwaysConsumeMouseWheel: false,
                      },
                      snippetSuggestions: "top",
                      suggest: {
                        insertMode: "replace",
                        preview: true,
                        showWords: true,
                      },
                      suggestOnTriggerCharacters: true,
                      tabCompletion: "on",
                      wordBasedSuggestions: "currentDocument",
                      wordWrap: editorSettings.wordWrap,
                    }}
                    path={currentEditorPath}
                    theme="codevx-dark"
                    value={currentEditorValue}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-800 bg-[#111827] px-4 py-3">
                  <Button
                    className="h-10 rounded-full bg-blue-600 px-5 text-white hover:bg-blue-700"
                    disabled={Boolean(isRunningCode)}
                    onClick={handleRunCode}
                    type="button"
                  >
                    <Play className="mr-2 h-4 w-4" />
                    {isRunningCode ? "Running..." : "Run Code"}
                  </Button>
                </div>
              </div>
            </section>

            {showWideWorkspace ? (
              <div className="flex min-h-0 items-center justify-center">
                <button
                  aria-label="Resize preview width"
                  className={cn(
                    "group flex h-full w-[14px] cursor-col-resize touch-none items-center justify-center",
                    isResizingPanels && "bg-slate-200/60",
                  )}
                  onPointerDown={(event) => {
                    event.preventDefault();
                    handleResizePointerDown(event.clientX);
                  }}
                  type="button"
                >
                  <span className="flex h-28 w-2 items-center justify-center rounded-full bg-slate-200 text-slate-500 transition group-hover:bg-slate-300">
                    <GripVertical className="h-4 w-4" />
                  </span>
                </button>
              </div>
            ) : null}

            <section className="flex min-h-0 flex-col overflow-hidden border border-slate-200 bg-white shadow-[0_20px_50px_rgba(15,23,42,0.06)]">
              {supportsBrowserPreview ? (
                <>
                  <div
                    className="relative min-h-[320px] flex-1 overflow-hidden bg-white xl:min-h-0"
                    ref={previewSurfaceRef}
                  >
                    {previewSettings.mode === "responsive" ? (
                      previewDocument ? (
                        <iframe
                          className="h-full w-full bg-white"
                          sandbox="allow-scripts"
                          srcDoc={previewDocument}
                          title={`${selectedLanguage} preview`}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-slate-400">
                          Run Code to refresh the preview.
                        </div>
                      )
                    ) : (
                      <div className="flex h-full items-center justify-center overflow-auto bg-slate-100 p-4">
                        <div
                          className={cn(
                            "shrink-0 overflow-hidden border border-slate-200 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.08)]",
                            previewSettings.inspect &&
                              "ring-2 ring-blue-400/60 ring-offset-2 ring-offset-slate-100",
                          )}
                          style={{
                            height: scaledPreviewHeight,
                            width: scaledPreviewWidth,
                          }}
                        >
                          {previewDocument ? (
                            <iframe
                              className="border-0"
                              sandbox="allow-scripts"
                              srcDoc={previewDocument}
                              style={{
                                height: previewSettings.height,
                                transform: `scale(${previewScale})`,
                                transformOrigin: "top left",
                                width: previewSettings.width,
                              }}
                              title={`${selectedLanguage} preview`}
                            />
                          ) : (
                            <div
                              className="flex items-center justify-center text-sm text-slate-400"
                              style={{
                                height: previewSettings.height,
                                transform: `scale(${previewScale})`,
                                transformOrigin: "top left",
                                width: previewSettings.width,
                              }}
                            >
                              Run Code to refresh the preview.
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {previewSettings.inspect ? (
                      <div className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-slate-950/80 px-3 py-1 text-[11px] font-medium tracking-[0.08em] text-white shadow-lg">
                        {inspectLabel}
                      </div>
                    ) : null}
                  </div>

                  {previewSettings.showConsole ? (
                    <div className="h-40 shrink-0 border-t border-slate-800 bg-[#0b1220]">
                      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
                        <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
                          Console
                        </p>
                        <button
                          className="text-xs text-slate-400 transition hover:text-white"
                          onClick={() =>
                            setRuntimeLogs((currentLogs) =>
                              currentLogs.length > 0 ? [] : currentLogs,
                            )
                          }
                          type="button"
                        >
                          Clear
                        </button>
                      </div>

                      <div className="h-[calc(100%-41px)] overflow-auto px-4 py-3 font-mono text-xs leading-6">
                        {runtimeLogs.length > 0 ? (
                          runtimeLogs.map((entry, index) => (
                            <div
                              className={cn(
                                "break-words",
                                entry.level === "error" && "text-rose-400",
                                entry.level === "warn" && "text-amber-300",
                                entry.level === "log" && "text-slate-200",
                              )}
                              key={`${entry.level}-${index}-${entry.message}`}
                            >
                              [{entry.level}] {entry.message}
                            </div>
                          ))
                        ) : (
                          <div className="text-slate-500">
                            Console output will appear here.
                          </div>
                        )}
                      </div>
                    </div>
                  ) : null}
                </>
              ) : (
                <div
                  className="relative flex min-h-0 flex-1 flex-col"
                  ref={runtimePanelRef}
                >
                  <div className="flex min-h-0 flex-1 flex-col">
                    <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">
                        Output
                      </p>
                      <p className="text-xs text-slate-400">
                        {isRunningCode ? "Running..." : "Press Run Code"}
                      </p>
                    </div>

                    <div className="min-h-0 flex-1 overflow-auto px-4 py-4">
                      {currentRuntimeState && currentRuntimeState.output ? (
                        <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-6 text-slate-700">
                          {currentRuntimeState.output}
                        </pre>
                      ) : (
                        <div className="font-mono text-sm leading-6 text-slate-400">
                          Run Code to see your program output here.
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    aria-label="Resize input and output"
                    className={cn(
                      "group z-10 flex h-3 shrink-0 cursor-row-resize touch-none items-center justify-center bg-slate-50",
                      isResizingRuntimePanels && "bg-blue-50",
                    )}
                    onPointerDown={(event) => {
                      event.preventDefault();
                      handleRuntimeResizePointerDown(event.clientY);
                    }}
                    type="button"
                  >
                    <span className="flex h-2 w-24 items-center justify-center rounded-full bg-slate-200 text-slate-500 transition group-hover:bg-slate-300">
                      <GripVertical className="h-4 w-4 rotate-90" />
                    </span>
                  </button>

                  <div
                    className="flex min-h-0 flex-col border-t border-slate-200 bg-slate-50/80"
                    style={{
                      height: runtimeInputHeight,
                    }}
                  >
                    <div className="px-4 pb-2 pt-4">
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">
                        Input
                      </p>
                    </div>
                    <div className="min-h-0 flex-1 px-4 pb-4">
                      <textarea
                        className="h-full min-h-28 w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 font-mono text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100"
                        onChange={handleRuntimeInputChange}
                        placeholder="Enter stdin for your program here..."
                        value={currentRuntimeInput}
                      />
                    </div>
                  </div>

                  {isResizingRuntimePanels ? (
                    <div
                      className="absolute inset-0 z-20 cursor-row-resize touch-none"
                      onPointerCancel={stopRuntimeResizingPanels}
                      onPointerMove={(event) =>
                        handleRuntimeResizePointerMove(event.clientY)
                      }
                      onPointerUp={stopRuntimeResizingPanels}
                    />
                  ) : null}
                </div>
              )}
            </section>

            {showWideWorkspace && isResizingPanels ? (
              <div
                className="absolute inset-0 z-20 cursor-col-resize touch-none"
                onPointerCancel={stopResizingPanels}
                onPointerMove={(event) => handleResizePointerMove(event.clientX)}
                onPointerUp={stopResizingPanels}
              />
            ) : null}
          </div>
        </div>
      </WorkspaceShell>

      {isEditorSettingsOpen ? (
        <EditorSettingsModal
          editorSettings={editorSettings}
          onClose={() => setIsEditorSettingsOpen(false)}
          onReset={() => {
            setEditorSettings(defaultEditorSettings);
            setPreviewSettings(defaultPreviewSettings);
            setRuntimeLogs([]);
          }}
          previewSettings={previewSettings}
          previewPresets={previewPresets}
          setPreviewSettings={setPreviewSettings}
          setEditorSettings={setEditorSettings}
          showPreviewControls={supportsBrowserPreview}
        />
      ) : null}
    </>
  );
}

function LanguageSelect({
  onChange,
  selectedLanguage,
}: {
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  selectedLanguage: LanguageId;
}) {
  return (
    <label className="relative">
      <select
        className="h-10 appearance-none rounded-md border border-slate-200 bg-white px-3 pr-8 text-sm text-slate-900 outline-none"
        onChange={onChange}
        value={selectedLanguage}
      >
        {languageCatalog.map((language) => (
          <option
            key={language.id}
            value={language.id}
          >
            {language.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </label>
  );
}

function FileTab({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium uppercase tracking-[0.14em] transition",
        active
          ? "border-slate-950 bg-slate-950 text-slate-50"
          : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-white",
      )}
      onClick={onClick}
      type="button"
    >
      <FileCode2 className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function ToolbarIconButton({
  children,
  label,
  onClick,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100"
      onClick={onClick}
      title={label}
      type="button"
    >
      {children}
    </button>
  );
}

function QuickPreviewButton({
  active,
  children,
  label,
  onClick,
}: {
  active: boolean;
  children?: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-full border px-3 text-sm font-medium transition",
        active
          ? "border-blue-200 bg-blue-50 text-blue-700 shadow-sm"
          : "border-transparent bg-transparent text-slate-600 hover:border-slate-200 hover:bg-white hover:text-slate-950",
      )}
      onClick={onClick}
      type="button"
    >
      {children}
      {label}
    </button>
  );
}

function EditorSettingsModal({
  editorSettings,
  onClose,
  onReset,
  previewPresets,
  previewSettings,
  showPreviewControls,
  setPreviewSettings,
  setEditorSettings,
}: {
  editorSettings: EditorSettings;
  onClose: () => void;
  onReset: () => void;
  previewPresets: PreviewPreset[];
  previewSettings: PreviewSettings;
  showPreviewControls: boolean;
  setPreviewSettings: Dispatch<SetStateAction<PreviewSettings>>;
  setEditorSettings: Dispatch<SetStateAction<EditorSettings>>;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <div className="max-h-[90vh] w-full max-w-[420px] overflow-y-auto rounded-[1.2rem] border border-slate-200 bg-white p-4 shadow-[0_24px_80px_rgba(15,23,42,0.16)]">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <p className="text-lg font-semibold text-slate-950">
              {showPreviewControls ? "Workspace Settings" : "Editor Settings"}
            </p>
          </div>
          <button
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100"
            onClick={onClose}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {showPreviewControls ? (
            <>
              <div className="flex flex-wrap gap-6 border-b border-slate-200 pb-4">
                <label className="inline-flex items-center gap-2 text-sm text-slate-600">
                  <input
                    checked={previewSettings.inspect}
                    onChange={(event) =>
                      setPreviewSettings((current) => ({
                        ...current,
                        inspect: event.target.checked,
                      }))
                    }
                    type="checkbox"
                  />
                  Inspect
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-slate-600">
                  <input
                    checked={previewSettings.showConsole}
                    onChange={(event) =>
                      setPreviewSettings((current) => ({
                        ...current,
                        showConsole: event.target.checked,
                      }))
                    }
                    type="checkbox"
                  />
                  Console
                </label>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium text-slate-700">Select a device size</p>
                <div className="grid gap-2">
                  <button
                    className={cn(
                      "rounded-[1rem] border px-4 py-3 text-left text-sm transition",
                      previewSettings.mode === "responsive"
                        ? "border-blue-200 bg-blue-50 text-blue-700 shadow-sm"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                    )}
                    onClick={() =>
                      setPreviewSettings((current) => ({
                        ...current,
                        mode: "responsive",
                      }))
                    }
                    type="button"
                  >
                    Responsive
                  </button>

                  {previewPresets.map((preset) => {
                    const isActive =
                      previewSettings.mode === "fixed" &&
                      previewSettings.width === preset.width &&
                      previewSettings.height === preset.height;

                    return (
                      <button
                        className={cn(
                          "rounded-[1rem] border px-4 py-3 text-left text-sm transition",
                          isActive
                            ? "border-blue-200 bg-blue-50 text-blue-700 shadow-sm"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                        )}
                        key={preset.label}
                        onClick={() =>
                          setPreviewSettings((current) => ({
                            ...current,
                            mode: "fixed",
                            width: preset.width,
                            height: preset.height,
                          }))
                        }
                        type="button"
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <RangeRow
                label="Width"
                max={1600}
                min={320}
                value={previewSettings.width}
                onChange={(value) =>
                  setPreviewSettings((current) => ({
                    ...current,
                    mode: "fixed",
                    width: value,
                  }))
                }
              />

              <RangeRow
                label="Height"
                max={1400}
                min={480}
                value={previewSettings.height}
                onChange={(value) =>
                  setPreviewSettings((current) => ({
                    ...current,
                    mode: "fixed",
                    height: value,
                  }))
                }
              />

              <div className="rounded-[1rem] bg-blue-50 px-4 py-3 text-xs font-medium text-blue-700">
                Keep zoom at 100% for correct output.
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="mb-4 text-sm font-medium text-slate-700">Editor</p>
              </div>
            </>
          ) : (
            <div className="border-t border-slate-200 pt-1">
              <p className="mb-4 text-sm font-medium text-slate-700">Editor</p>
            </div>
          )}

          <RangeRow
            label="Font"
            max={22}
            min={12}
            value={editorSettings.fontSize}
            onChange={(value) =>
              setEditorSettings((current) => ({
                ...current,
                fontSize: value,
              }))
            }
          />

          <div className="space-y-3">
            <p className="text-sm font-medium text-slate-700">Display</p>

            <label className="inline-flex items-center gap-2 text-sm text-slate-600">
              <input
                checked={editorSettings.lineNumbers}
                onChange={(event) =>
                  setEditorSettings((current) => ({
                    ...current,
                    lineNumbers: event.target.checked,
                  }))
                }
                type="checkbox"
              />
              Line numbers
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-slate-600">
              <input
                checked={editorSettings.minimap}
                onChange={(event) =>
                  setEditorSettings((current) => ({
                    ...current,
                    minimap: event.target.checked,
                  }))
                }
                type="checkbox"
              />
              Minimap
            </label>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-slate-700">Wrap</p>
            <div className="flex gap-2">
              {(["off", "on"] as const).map((value) => (
                <button
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm transition",
                    editorSettings.wordWrap === value
                      ? "border-blue-200 bg-blue-50 text-blue-700 shadow-sm"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                  )}
                  key={value}
                  onClick={() =>
                    setEditorSettings((current) => ({
                      ...current,
                      wordWrap: value,
                    }))
                  }
                  type="button"
                >
                  {value === "off" ? "Off" : "On"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-3">
          <Button
            className="rounded-full border border-slate-200 bg-white px-5 text-slate-700 hover:bg-slate-100"
            onClick={onReset}
            type="button"
            variant="outline"
          >
            Reset
          </Button>
          <Button
            className="rounded-full bg-blue-600 px-5 text-white hover:bg-blue-700"
            onClick={onClose}
            type="button"
          >
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}

function RangeRow({
  label,
  max,
  min,
  onChange,
  value,
}: {
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  value: number;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-12 text-sm text-slate-600">{label}</span>
      <input
        className="flex-1"
        max={max}
        min={min}
        onChange={(event) => onChange(Number(event.target.value))}
        type="range"
        value={value}
      />
      <div className="w-16 rounded-full border border-slate-200 bg-white px-3 py-2 text-center text-sm text-slate-600">
        {value}
      </div>
    </div>
  );
}

function createWebPreviewDocument(files: Record<WebFileId, string>) {
  const safeCss = files.css.replace(/<\/style>/gi, "<\\/style>");
  const safeJs = files.js.replace(/<\/script>/gi, "<\\/script>");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>${safeCss}</style>
  </head>
  <body>
    ${files.html}
    <script>
      const logs = [];

      function serialize(value) {
        if (typeof value === "string") {
          return value;
        }

        try {
          return JSON.stringify(value);
        } catch (error) {
          return String(value);
        }
      }

      function pushLog(level, args) {
        logs.push({
          level,
          message: args.map(serialize).join(" ")
        });

        parent.postMessage({ source: "codevx-preview", logs }, "*");
      }

      const originalConsole = {
        log: console.log.bind(console),
        warn: console.warn.bind(console),
        error: console.error.bind(console),
      };

      console.log = (...args) => {
        originalConsole.log(...args);
        pushLog("log", args);
      };

      console.warn = (...args) => {
        originalConsole.warn(...args);
        pushLog("warn", args);
      };

      console.error = (...args) => {
        originalConsole.error(...args);
        pushLog("error", args);
      };

      window.addEventListener("error", (event) => {
        pushLog("error", [event.message]);
      });

      try {
        ${safeJs}
      } catch (error) {
        pushLog("error", [error instanceof Error ? error.message : String(error)]);
      }

      if (logs.length === 0) {
        pushLog("log", ["Preview loaded"]);
      }
    </script>
  </body>
</html>`;
}

function createJavaScriptPreviewDocument(code: string) {
  const safeCode = code.replace(/<\/script>/gi, "<\\/script>");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
      body {
        margin: 0;
        padding: 16px;
        font-family: Arial, sans-serif;
        color: #0f172a;
        background: #ffffff;
      }
    </style>
  </head>
  <body>
    <script>
      const logs = [];

      function serialize(value) {
        if (typeof value === "string") {
          return value;
        }

        try {
          return JSON.stringify(value);
        } catch (error) {
          return String(value);
        }
      }

      function pushLog(level, args) {
        logs.push({
          level,
          message: args.map(serialize).join(" ")
        });

        parent.postMessage({ source: "codevx-preview", logs }, "*");
      }

      console.log = (...args) => pushLog("log", args);
      console.warn = (...args) => pushLog("warn", args);
      console.error = (...args) => pushLog("error", args);

      window.addEventListener("error", (event) => {
        pushLog("error", [event.message]);
      });

      try {
        ${safeCode}
      } catch (error) {
        pushLog("error", [error instanceof Error ? error.message : String(error)]);
      }

      if (logs.length === 0) {
        pushLog("log", ["JavaScript executed"]);
      }
    </script>
  </body>
</html>`;
}

function getDisplayName(email: string | null) {
  if (!email) {
    return "Workspace";
  }

  const [name] = email.split("@");

  return name
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getInitials(email: string | null) {
  if (!email) {
    return "CV";
  }

  const [name] = email.split("@");
  const parts = name.split(/[._-]+/).filter(Boolean);

  if (parts.length === 0) {
    return "CV";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}
