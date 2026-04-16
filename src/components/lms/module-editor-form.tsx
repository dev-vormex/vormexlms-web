"use client";

import { ChevronDown, LoaderCircle, PencilLine, PlusCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  createLmsModule,
  type LmsCourseDetailModule,
  updateLmsModule,
} from "@/lib/lms-api";
import { createClient } from "@/lib/supabase/client";

import {
  ManagementCheckbox,
  ManagementField,
  ManagementFormCard,
  ManagementInput,
  ManagementNotice,
  ManagementTextarea,
} from "./management-form-primitives";

type ModuleEditorFormProps =
  | {
      courseId: string;
      defaultExpanded?: boolean;
      mode: "create";
      nextPosition: number;
    }
  | {
      defaultExpanded?: boolean;
      mode: "update";
      module: LmsCourseDetailModule;
    };

export function ModuleEditorForm(props: ModuleEditorFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isExpanded, setIsExpanded] = useState(
    props.defaultExpanded ?? props.mode === "create",
  );
  const initialModule = props.mode === "update" ? props.module : null;
  const initialPosition =
    props.mode === "create" ? props.nextPosition : (initialModule?.position ?? 1);
  const [title, setTitle] = useState(initialModule?.title ?? "");
  const [description, setDescription] = useState(initialModule?.description ?? "");
  const [position, setPosition] = useState(String(initialPosition));
  const [dripDays, setDripDays] = useState(
    String(initialModule?.dripDays ?? 0),
  );
  const [isPublished, setIsPublished] = useState(
    initialModule?.isPublished ?? false,
  );
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      setError(null);
      setMessage(null);

      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        setError("Your session expired. Sign in again to manage modules.");
        return;
      }

      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        position: Number(position || 1),
        dripDays: Number(dripDays || 0),
        isPublished,
      };

      const result =
        props.mode === "create"
          ? await createLmsModule(session.access_token, props.courseId, payload)
          : await updateLmsModule(session.access_token, initialModule!.id, payload);

      if (!result.data) {
        setError(result.error ?? "Module changes could not be saved.");
        return;
      }

      setMessage(props.mode === "create" ? "Module created." : "Module updated.");
      router.refresh();
      if (props.mode === "create") {
        setTitle("");
        setDescription("");
      }
    });
  }

  return (
    <ManagementFormCard>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg text-white">
            {props.mode === "create" ? "Add module" : "Edit module"}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-white/58">
            {props.mode === "create"
              ? "Insert the next module into the course structure."
              : "Adjust sequencing, copy, and visibility for this module."}
          </p>
        </div>
        <Button
          className="h-10 rounded-full border border-white/10 bg-white/10 px-4 text-white transition hover:bg-white/16"
          onClick={() => setIsExpanded((value) => !value)}
          type="button"
          variant="ghost"
        >
          <ChevronDown
            className={`mr-2 h-4 w-4 transition ${isExpanded ? "rotate-180" : ""}`}
          />
          {isExpanded ? "Hide editor" : props.mode === "create" ? "Open create form" : "Edit module"}
        </Button>
      </div>

      {isExpanded ? (
        <form
          className="mt-6 grid gap-5"
          onSubmit={handleSubmit}
        >
          <div className="grid gap-5 md:grid-cols-2">
            <ManagementField
              htmlFor={`${props.mode}-module-title-${initialModule?.id ?? "new"}`}
              label="Title"
            >
              <ManagementInput
                id={`${props.mode}-module-title-${initialModule?.id ?? "new"}`}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Module title"
                required
                value={title}
              />
            </ManagementField>

            <ManagementField
              htmlFor={`${props.mode}-module-position-${initialModule?.id ?? "new"}`}
              label="Position"
            >
              <ManagementInput
                id={`${props.mode}-module-position-${initialModule?.id ?? "new"}`}
                min={1}
                onChange={(event) => setPosition(event.target.value)}
                type="number"
                value={position}
              />
            </ManagementField>

            <ManagementField
              htmlFor={`${props.mode}-module-drip-${initialModule?.id ?? "new"}`}
              hint="Use `0` for immediate release."
              label="Drip delay in days"
            >
              <ManagementInput
                id={`${props.mode}-module-drip-${initialModule?.id ?? "new"}`}
                min={0}
                onChange={(event) => setDripDays(event.target.value)}
                type="number"
                value={dripDays}
              />
            </ManagementField>
          </div>

          <ManagementField
            htmlFor={`${props.mode}-module-description-${initialModule?.id ?? "new"}`}
            label="Description"
          >
            <ManagementTextarea
              className="min-h-[140px]"
              id={`${props.mode}-module-description-${initialModule?.id ?? "new"}`}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe what this module covers."
              value={description}
            />
          </ManagementField>

          <ManagementCheckbox
            checked={isPublished}
            id={`${props.mode}-module-published-${initialModule?.id ?? "new"}`}
            label="Module is published"
            onChange={setIsPublished}
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              className="h-11 rounded-full bg-white px-5 text-slate-950 transition hover:bg-white/90"
              disabled={isPending}
              type="submit"
            >
              {isPending ? (
                <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
              ) : props.mode === "create" ? (
                <PlusCircle className="mr-2 h-4 w-4" />
              ) : (
                <PencilLine className="mr-2 h-4 w-4" />
              )}
              {props.mode === "create" ? "Create module" : "Save module"}
            </Button>

            {message ? <ManagementNotice tone="success">{message}</ManagementNotice> : null}
            {error ? <ManagementNotice tone="error">{error}</ManagementNotice> : null}
          </div>
        </form>
      ) : null}
    </ManagementFormCard>
  );
}
