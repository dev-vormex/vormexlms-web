"use client";

import { Link2, LoaderCircle, Save, SendHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  saveAssignmentSubmission,
  type LmsAssignment,
  type LmsSubmission,
} from "@/lib/lms-api";
import { createClient } from "@/lib/supabase/client";

type AssignmentSubmissionFormProps = {
  assignment: LmsAssignment;
  initialSubmission: LmsSubmission | null;
};

export function AssignmentSubmissionForm({
  assignment,
  initialSubmission,
}: AssignmentSubmissionFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submission, setSubmission] = useState(initialSubmission);
  const [textResponse, setTextResponse] = useState(
    initialSubmission?.textResponse ?? "",
  );
  const [linkUrl, setLinkUrl] = useState(initialSubmission?.linkUrl ?? "");
  const [attachmentUrl, setAttachmentUrl] = useState(
    initialSubmission?.attachmentUrl ?? "",
  );

  useEffect(() => {
    setSubmission(initialSubmission);
    setTextResponse(initialSubmission?.textResponse ?? "");
    setLinkUrl(initialSubmission?.linkUrl ?? "");
    setAttachmentUrl(initialSubmission?.attachmentUrl ?? "");
  }, [initialSubmission]);

  const isBusy = isSaving;

  async function submitSubmission(status: "draft" | "submitted") {
    if (status === "submitted" && !hasRequiredContent(assignment, textResponse, linkUrl, attachmentUrl)) {
      setError(readRequiredContentMessage(assignment.submissionType));
      setMessage(null);
      return;
    }

    setIsSaving(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setIsSaving(false);
      setError("Your session expired. Sign in again to save your work.");
      return;
    }

    const result = await saveAssignmentSubmission(
      session.access_token,
      assignment.id,
      {
        status,
        textResponse: textResponse.trim() || null,
        attachmentUrl: attachmentUrl.trim() || null,
        linkUrl: linkUrl.trim() || null,
      },
    );

    setIsSaving(false);

    if (!result.data) {
      setError(result.error ?? "The assignment could not be saved.");
      return;
    }

    setSubmission(result.data.submission);
    setTextResponse(result.data.submission.textResponse ?? "");
    setLinkUrl(result.data.submission.linkUrl ?? "");
    setAttachmentUrl(result.data.submission.attachmentUrl ?? "");
    setMessage(status === "draft" ? "Draft saved." : "Assignment submitted.");
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-3">
        <InfoTile
          label="Current status"
          value={submission?.status ?? "Not started"}
        />
        <InfoTile
          label="Last updated"
          value={formatFormDate(submission?.updatedAt ?? null)}
        />
        <InfoTile
          label="Submitted at"
          value={formatFormDate(submission?.submittedAt ?? null)}
        />
      </div>

      {(submission?.score !== null && submission?.score !== undefined) || submission?.feedback ? (
        <div className="rounded-[1.5rem] border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-xs uppercase tracking-[0.24em] text-emerald-700">
            Review Snapshot
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            Score:{" "}
            <span className="text-slate-950">
              {submission?.score ?? "Pending"}
            </span>
          </p>
          {submission?.feedback ? (
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
              {submission.feedback}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-5">
        {assignment.submissionType === "link" ? (
          <FieldGroup
            description="Share the link that should be reviewed for this assignment."
            htmlFor="assignment-link"
            label="Submission link"
          >
            <input
              className="h-12 rounded-[1.15rem] border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-950"
              disabled={isBusy}
              id="assignment-link"
              onChange={(event) => setLinkUrl(event.target.value)}
              placeholder="https://"
              type="url"
              value={linkUrl}
            />
          </FieldGroup>
        ) : null}

        {assignment.submissionType === "file" ? (
          <FieldGroup
            description="Paste the uploaded file URL for now. Storage upload UI can be layered in later."
            htmlFor="assignment-file"
            label="Attachment URL"
          >
            <input
              className="h-12 rounded-[1.15rem] border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-950"
              disabled={isBusy}
              id="assignment-file"
              onChange={(event) => setAttachmentUrl(event.target.value)}
              placeholder="https://files.example.com/submission.pdf"
              type="url"
              value={attachmentUrl}
            />
          </FieldGroup>
        ) : null}

        <FieldGroup
          description={
            assignment.submissionType === "text"
              ? "Write the response directly in the LMS."
              : "Use this area for notes, context, or a short explanation."
          }
          htmlFor="assignment-text"
          label={
            assignment.submissionType === "text" ? "Written response" : "Supporting notes"
          }
        >
          <textarea
            className="min-h-[220px] rounded-[1.3rem] border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-relaxed text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-950"
            disabled={isBusy}
            id="assignment-text"
            onChange={(event) => setTextResponse(event.target.value)}
            placeholder={
              assignment.submissionType === "text"
                ? "Write your answer here."
                : "Add any context that should travel with the submission."
            }
            value={textResponse}
          />
        </FieldGroup>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          className="h-12 rounded-full bg-slate-950 px-6 text-white transition hover:bg-slate-800"
          disabled={isBusy}
          onClick={() => void submitSubmission("draft")}
          type="button"
        >
          {isBusy ? (
            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save draft
        </Button>

        <Button
          className="h-12 rounded-full border border-slate-200 bg-slate-100 px-6 text-slate-700 transition hover:bg-slate-200"
          disabled={isBusy}
          onClick={() => void submitSubmission("submitted")}
          type="button"
          variant="ghost"
        >
          <SendHorizontal className="mr-2 h-4 w-4" />
          Submit work
        </Button>
      </div>

      <div className="grid gap-2 text-sm">
        <p className="inline-flex items-center gap-2 text-slate-500">
          <Link2 className="h-4 w-4" />
          Saved values stay attached to this assignment without reloading the whole page.
        </p>
        {message ? (
          <p
            aria-live="polite"
            className="text-emerald-700"
          >
            {message}
          </p>
        ) : null}
        {error ? (
          <p
            aria-live="polite"
            className="text-amber-700"
          >
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function FieldGroup({
  children,
  description,
  htmlFor,
  label,
}: {
  children: ReactNode;
  description: string;
  htmlFor: string;
  label: string;
}) {
  return (
    <div className="grid gap-3">
      <label
        className="text-xs uppercase tracking-[0.24em] text-slate-500"
        htmlFor={htmlFor}
      >
        {label}
      </label>
      {children}
      <p className="text-sm leading-relaxed text-slate-500">{description}</p>
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.35rem] border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">{value}</p>
    </div>
  );
}

function hasRequiredContent(
  assignment: LmsAssignment,
  textResponse: string,
  linkUrl: string,
  attachmentUrl: string,
) {
  if (assignment.submissionType === "text") {
    return textResponse.trim().length > 0;
  }

  if (assignment.submissionType === "link") {
    return linkUrl.trim().length > 0;
  }

  return attachmentUrl.trim().length > 0;
}

function readRequiredContentMessage(
  submissionType: LmsAssignment["submissionType"],
) {
  if (submissionType === "text") {
    return "Write your response before submitting.";
  }

  if (submissionType === "link") {
    return "Add the submission link before submitting.";
  }

  return "Add the attachment URL before submitting.";
}

function formatFormDate(value: string | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
