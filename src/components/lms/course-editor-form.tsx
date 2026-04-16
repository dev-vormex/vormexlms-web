"use client";

import { LoaderCircle, PencilLine, PlusCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  createLmsCourse,
  type LmsCourse,
  type CourseLevel,
  type CourseStatus,
  updateLmsCourse,
} from "@/lib/lms-api";
import { createClient } from "@/lib/supabase/client";

import {
  ManagementCheckbox,
  ManagementField,
  ManagementFormCard,
  ManagementInput,
  ManagementNotice,
  ManagementSelect,
  ManagementTextarea,
} from "./management-form-primitives";

type CourseEditorFormProps = {
  managerRole: "admin" | "instructor";
  mode: "create" | "update";
  course?: LmsCourse;
};

export function CourseEditorForm({
  managerRole,
  mode,
  course,
}: CourseEditorFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [slug, setSlug] = useState(course?.slug ?? "");
  const [title, setTitle] = useState(course?.title ?? "");
  const [shortDescription, setShortDescription] = useState(
    course?.shortDescription ?? "",
  );
  const [description, setDescription] = useState(course?.description ?? "");
  const [status, setStatus] = useState<CourseStatus>(course?.status ?? "draft");
  const [level, setLevel] = useState<CourseLevel>(course?.level ?? "beginner");
  const [thumbnailUrl, setThumbnailUrl] = useState(course?.thumbnailUrl ?? "");
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    String(course?.estimatedMinutes ?? 45),
  );
  const [enrollmentOpen, setEnrollmentOpen] = useState(
    course?.enrollmentOpen ?? true,
  );
  const [instructorId, setInstructorId] = useState(course?.instructorId ?? "");
  const existingCourse = mode === "update" ? course ?? null : null;

  if (mode === "update" && !existingCourse) {
    return null;
  }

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
        setError("Your session expired. Sign in again to manage courses.");
        return;
      }

      const payload = {
        slug: slug.trim(),
        title: title.trim(),
        shortDescription: shortDescription.trim() || null,
        description: description.trim() || null,
        status,
        level,
        thumbnailUrl: thumbnailUrl.trim() || null,
        estimatedMinutes: Number(estimatedMinutes || 0),
        enrollmentOpen,
        ...(managerRole === "admin" && instructorId.trim()
          ? { instructorId: instructorId.trim() }
          : {}),
      };

      const result =
        mode === "create"
          ? await createLmsCourse(session.access_token, payload)
          : await updateLmsCourse(session.access_token, existingCourse!.id, payload);

      if (!result.data) {
        setError(result.error ?? "Course changes could not be saved.");
        return;
      }

      setMessage(mode === "create" ? "Course created." : "Course updated.");

      if (mode === "create") {
        router.push(`/manage/courses/${result.data.course.slug}`);
        router.refresh();
        return;
      }

      const nextSlug = result.data.course.slug;

      if (nextSlug !== existingCourse!.slug) {
        router.push(`/manage/courses/${nextSlug}`);
        return;
      }

      router.refresh();
    });
  }

  return (
    <ManagementFormCard>
      <div className="flex flex-col gap-2">
        <h3 className="text-xl text-white">
          {mode === "create" ? "Create a course" : "Edit course settings"}
        </h3>
        <p className="text-sm leading-relaxed text-white/62">
          {mode === "create"
            ? "Start a new learning path and route directly into its management workspace."
            : "Adjust the public metadata, enrollment state, and publishing details for this course."}
        </p>
      </div>

      <form
        className="mt-6 grid gap-5"
        onSubmit={handleSubmit}
      >
        <div className="grid gap-5 md:grid-cols-2">
          <ManagementField
            htmlFor={`${mode}-course-title`}
            label="Title"
          >
            <ManagementInput
              id={`${mode}-course-title`}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Designing Your First LMS Course"
              required
              value={title}
            />
          </ManagementField>

          <ManagementField
            htmlFor={`${mode}-course-slug`}
            hint="Use lowercase letters and hyphens only."
            label="Slug"
          >
            <ManagementInput
              id={`${mode}-course-slug`}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="designing-your-first-lms-course"
              required
              value={slug}
            />
          </ManagementField>

          <ManagementField
            htmlFor={`${mode}-course-level`}
            label="Level"
          >
            <ManagementSelect
              id={`${mode}-course-level`}
              onChange={(event) => setLevel(event.target.value as CourseLevel)}
              value={level}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </ManagementSelect>
          </ManagementField>

          <ManagementField
            htmlFor={`${mode}-course-status`}
            label="Status"
          >
            <ManagementSelect
              id={`${mode}-course-status`}
              onChange={(event) => setStatus(event.target.value as CourseStatus)}
              value={status}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </ManagementSelect>
          </ManagementField>

          <ManagementField
            htmlFor={`${mode}-course-minutes`}
            label="Estimated minutes"
          >
            <ManagementInput
              id={`${mode}-course-minutes`}
              min={0}
              onChange={(event) => setEstimatedMinutes(event.target.value)}
              type="number"
              value={estimatedMinutes}
            />
          </ManagementField>

          <ManagementField
            htmlFor={`${mode}-course-thumbnail`}
            label="Thumbnail URL"
          >
            <ManagementInput
              id={`${mode}-course-thumbnail`}
              onChange={(event) => setThumbnailUrl(event.target.value)}
              placeholder="https://images.example.com/course-cover.jpg"
              type="url"
              value={thumbnailUrl}
            />
          </ManagementField>

          {managerRole === "admin" ? (
            <ManagementField
              htmlFor={`${mode}-course-instructor`}
              hint="Optional. Leave blank to assign the current admin session."
              label="Instructor ID"
            >
              <ManagementInput
                id={`${mode}-course-instructor`}
                onChange={(event) => setInstructorId(event.target.value)}
                placeholder="00000000-0000-0000-0000-000000000000"
                value={instructorId}
              />
            </ManagementField>
          ) : null}

          <ManagementField
            htmlFor={`${mode}-course-short-description`}
            label="Short description"
          >
            <ManagementTextarea
              className="min-h-[140px]"
              id={`${mode}-course-short-description`}
              onChange={(event) => setShortDescription(event.target.value)}
              placeholder="A short summary for cards and quick previews."
              value={shortDescription}
            />
          </ManagementField>
        </div>

        <ManagementField
          htmlFor={`${mode}-course-description`}
          label="Full description"
        >
          <ManagementTextarea
            id={`${mode}-course-description`}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the arc, outcomes, and expectations for this course."
            value={description}
          />
        </ManagementField>

        <ManagementCheckbox
          checked={enrollmentOpen}
          hint="When disabled, learners can still view previews but cannot newly enroll."
          id={`${mode}-course-enrollment-open`}
          label="Enrollment is open"
          onChange={setEnrollmentOpen}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            className="h-12 rounded-full bg-white px-6 text-slate-950 transition hover:bg-white/90"
            disabled={isPending}
            type="submit"
          >
            {isPending ? (
              <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
            ) : mode === "create" ? (
              <PlusCircle className="mr-2 h-4 w-4" />
            ) : (
              <PencilLine className="mr-2 h-4 w-4" />
            )}
            {mode === "create" ? "Create course" : "Save course"}
          </Button>

          {message ? <ManagementNotice tone="success">{message}</ManagementNotice> : null}
          {error ? <ManagementNotice tone="error">{error}</ManagementNotice> : null}
        </div>
      </form>
    </ManagementFormCard>
  );
}
