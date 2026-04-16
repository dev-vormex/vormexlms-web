import { spawn, type ChildProcess } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import ts from "typescript";

export type RunnableLanguage =
  | "c"
  | "cpp"
  | "csharp"
  | "go"
  | "java"
  | "php"
  | "python"
  | "rust"
  | "sql"
  | "typescript";

export type CodeExecutionResult = {
  output: string;
  status: "compile_error" | "runtime_error" | "success" | "timeout" | "unsupported";
};

type CommandExecutionResult = {
  exitCode: number | null;
  stderr: string;
  stdout: string;
  timedOut: boolean;
};

const EXECUTION_TIMEOUT_MS = 8000;
const MAX_OUTPUT_LENGTH = 120_000;

function appendOutput(current: string, chunk: string) {
  if (current.length >= MAX_OUTPUT_LENGTH) {
    return current;
  }

  return `${current}${chunk}`.slice(0, MAX_OUTPUT_LENGTH);
}

function formatCommandOutput(stdout: string, stderr: string) {
  const safeStdout = stdout.trimEnd();
  const safeStderr = stderr.trimEnd();

  if (safeStdout && safeStderr) {
    return `${safeStdout}\n\n${safeStderr}`;
  }

  if (safeStdout) {
    return safeStdout;
  }

  if (safeStderr) {
    return safeStderr;
  }

  return "";
}

function formatTypeScriptDiagnostics(diagnostics: readonly ts.Diagnostic[]) {
  return diagnostics
    .map((diagnostic) => {
      const message = ts.flattenDiagnosticMessageText(
        diagnostic.messageText,
        "\n",
      );

      if (!diagnostic.file || diagnostic.start === undefined) {
        return message;
      }

      const position = diagnostic.file.getLineAndCharacterOfPosition(
        diagnostic.start,
      );

      return `${diagnostic.file.fileName}:${position.line + 1}:${position.character + 1} ${message}`;
    })
    .join("\n");
}

function buildUnsupportedResult(language: RunnableLanguage) {
  return {
    output: `${language.toUpperCase()} execution is not available on this machine.`,
    status: "unsupported",
  } satisfies CodeExecutionResult;
}

function terminateChildProcess(child: ChildProcess) {
  if (process.platform !== "win32" && typeof child.pid === "number") {
    try {
      process.kill(-child.pid, "SIGKILL");
      return;
    } catch {
      // Fall back to killing the direct child when the process group is unavailable.
    }
  }

  try {
    child.kill("SIGKILL");
  } catch {
    // Ignore cleanup failures when the process has already exited.
  }
}

async function executeCommand(
  command: string,
  args: string[],
  options: {
    cwd?: string;
    stdin?: string;
  } = {},
) {
  return new Promise<CommandExecutionResult | null>((resolve) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      detached: process.platform !== "win32",
      stdio: "pipe",
    });

    let stdout = "";
    let stderr = "";
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      terminateChildProcess(child);
    }, EXECUTION_TIMEOUT_MS);

    child.stdout.on("data", (chunk: Buffer | string) => {
      stdout = appendOutput(stdout, chunk.toString());
    });

    child.stderr.on("data", (chunk: Buffer | string) => {
      stderr = appendOutput(stderr, chunk.toString());
    });

    child.on("error", (error) => {
      clearTimeout(timer);

      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        resolve(null);
        return;
      }

      resolve({
        exitCode: 1,
        stderr: error.message,
        stdout,
        timedOut: false,
      });
    });

    child.on("close", (exitCode) => {
      clearTimeout(timer);
      resolve({
        exitCode,
        stderr,
        stdout,
        timedOut,
      });
    });

    if (typeof options.stdin === "string" && options.stdin.length > 0) {
      child.stdin.write(options.stdin);
    }

    child.stdin.on("error", () => {
      // Ignore EPIPE when the process exits before stdin is fully written.
    });
    child.stdin.end();
  });
}

function toTimedOutResult() {
  return {
    output: "Execution timed out. Try simplifying the program or using smaller input.",
    status: "timeout",
  } satisfies CodeExecutionResult;
}

function toRuntimeResult(result: CommandExecutionResult) {
  if (result.timedOut) {
    return toTimedOutResult();
  }

  if (result.exitCode === 0) {
    return {
      output: formatCommandOutput(result.stdout, result.stderr) || "Program finished with no output.",
      status: "success",
    } satisfies CodeExecutionResult;
  }

  return {
    output:
      formatCommandOutput(result.stdout, result.stderr) ||
      "Program exited with an error.",
    status: "runtime_error",
  } satisfies CodeExecutionResult;
}

function toCompileResult(result: CommandExecutionResult) {
  if (result.timedOut) {
    return toTimedOutResult();
  }

  if (result.exitCode === 0) {
    return null;
  }

  return {
    output:
      formatCommandOutput(result.stdout, result.stderr) ||
      "Compilation failed with no output.",
    status: "compile_error",
  } satisfies CodeExecutionResult;
}

export async function runCode({
  code,
  language,
  stdin,
}: {
  code: string;
  language: RunnableLanguage;
  stdin: string;
}) {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "codevx-"));

  try {
    switch (language) {
      case "python": {
        const sourcePath = path.join(tempDir, "main.py");
        await writeFile(sourcePath, code, "utf8");

        const result = await executeCommand("python3", [sourcePath], {
          stdin,
        });

        return result ? toRuntimeResult(result) : buildUnsupportedResult(language);
      }

      case "php": {
        const sourcePath = path.join(tempDir, "index.php");
        await writeFile(sourcePath, code, "utf8");

        const result = await executeCommand("php", [sourcePath], {
          stdin,
        });

        return result ? toRuntimeResult(result) : buildUnsupportedResult(language);
      }

      case "c": {
        const sourcePath = path.join(tempDir, "main.c");
        const outputPath = path.join(tempDir, "program");
        await writeFile(sourcePath, code, "utf8");

        const compileResult = await executeCommand(
          "gcc",
          [sourcePath, "-std=c11", "-O0", "-o", outputPath],
          { cwd: tempDir },
        );

        if (!compileResult) {
          return buildUnsupportedResult(language);
        }

        const compileError = toCompileResult(compileResult);

        if (compileError) {
          return compileError;
        }

        const runResult = await executeCommand(outputPath, [], {
          cwd: tempDir,
          stdin,
        });

        return runResult ? toRuntimeResult(runResult) : buildUnsupportedResult(language);
      }

      case "cpp": {
        const sourcePath = path.join(tempDir, "main.cpp");
        const outputPath = path.join(tempDir, "program");
        await writeFile(sourcePath, code, "utf8");

        const compileResult = await executeCommand(
          "g++",
          [sourcePath, "-std=c++17", "-O0", "-o", outputPath],
          { cwd: tempDir },
        );

        if (!compileResult) {
          return buildUnsupportedResult(language);
        }

        const compileError = toCompileResult(compileResult);

        if (compileError) {
          return compileError;
        }

        const runResult = await executeCommand(outputPath, [], {
          cwd: tempDir,
          stdin,
        });

        return runResult ? toRuntimeResult(runResult) : buildUnsupportedResult(language);
      }

      case "java": {
        const sourcePath = path.join(tempDir, "Main.java");
        await writeFile(sourcePath, code, "utf8");

        const compileResult = await executeCommand("javac", [sourcePath], {
          cwd: tempDir,
        });

        if (!compileResult) {
          return buildUnsupportedResult(language);
        }

        const compileError = toCompileResult(compileResult);

        if (compileError) {
          return compileError;
        }

        const runResult = await executeCommand(
          "java",
          ["-cp", tempDir, "Main"],
          {
            cwd: tempDir,
            stdin,
          },
        );

        return runResult ? toRuntimeResult(runResult) : buildUnsupportedResult(language);
      }

      case "typescript": {
        const diagnosticsHostFile = "main.ts";
        const transpileResult = ts.transpileModule(code, {
          compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2020,
          },
          fileName: diagnosticsHostFile,
          reportDiagnostics: true,
        });
        const diagnostics =
          transpileResult.diagnostics?.filter(
            (diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error,
          ) ?? [];

        if (diagnostics.length > 0) {
          return {
            output: formatTypeScriptDiagnostics(diagnostics),
            status: "compile_error",
          } satisfies CodeExecutionResult;
        }

        const outputPath = path.join(tempDir, "main.js");
        await writeFile(outputPath, transpileResult.outputText, "utf8");

        const runResult = await executeCommand("node", [outputPath], {
          cwd: tempDir,
          stdin,
        });

        return runResult ? toRuntimeResult(runResult) : buildUnsupportedResult(language);
      }

      case "sql": {
        const sqlScript = `.headers on
.mode box
${code}
`;
        const runResult = await executeCommand("sqlite3", [":memory:"], {
          cwd: tempDir,
          stdin: sqlScript,
        });

        return runResult ? toRuntimeResult(runResult) : buildUnsupportedResult(language);
      }

      case "go":
      case "rust":
      case "csharp":
        return buildUnsupportedResult(language);

      default:
        return {
          output: "This language is not supported yet.",
          status: "unsupported",
        } satisfies CodeExecutionResult;
    }
  } finally {
    await rm(tempDir, { force: true, recursive: true });
  }
}
