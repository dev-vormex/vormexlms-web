"use client";

import { LoaderCircle, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { enrollInCourse } from "@/lib/lms-api";

type EnrollCourseButtonProps = {
  courseId: string;
};

export function EnrollCourseButton({ courseId }: EnrollCourseButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleEnroll = () => {
    startTransition(async () => {
      setError(null);

      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        setError("Your session expired. Sign in again to enroll.");
        return;
      }

      const result = await enrollInCourse(session.access_token, courseId);

      if (!result.data) {
        setError(result.error ?? "Enrollment failed.");
        return;
      }

      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <Button
        className="h-12 rounded-full bg-white px-6 text-slate-950 transition hover:bg-white/90"
        disabled={isPending}
        onClick={handleEnroll}
        type="button"
      >
        {isPending ? (
          <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="mr-2 h-4 w-4" />
        )}
        Enroll Now
      </Button>

      {error ? (
        <p className="text-sm leading-relaxed text-amber-100/80">{error}</p>
      ) : null}
    </div>
  );
}
