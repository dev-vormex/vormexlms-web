"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type QuickRouteLinkProps = {
  href: string;
  label: string;
  note: string;
  className?: string;
  pendingLabel?: string;
  pendingNote?: string;
};

export function QuickRouteLink({
  href,
  label,
  note,
  className,
  pendingLabel = "Opening...",
  pendingNote = "Loading the next workspace now.",
}: QuickRouteLinkProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, setIsNavigating] = useState(false);
  const targetPath = useMemo(() => getTargetPath(href), [href]);
  const isInPageLink = !targetPath || targetPath === pathname;

  useEffect(() => {
    if (!targetPath) {
      return;
    }

    router.prefetch(targetPath);
  }, [router, targetPath]);

  useEffect(() => {
    if (!isNavigating || !targetPath) {
      return;
    }

    if (pathname === targetPath) {
      setIsNavigating(false);
    }
  }, [isNavigating, pathname, targetPath]);

  if (isInPageLink) {
    return (
      <Button
        asChild
        className={cn(
          "h-auto justify-between rounded-[1.35rem] border border-slate-200 bg-slate-50 px-4 py-3 text-left text-slate-900 transition hover:bg-slate-100",
          className,
        )}
        variant="ghost"
      >
        <Link href={href}>
          <div>
            <p className="text-sm text-slate-900">{label}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">
              {note}
            </p>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0" />
        </Link>
      </Button>
    );
  }

  return (
    <Button
      aria-busy={isNavigating}
      className={cn(
        "h-auto justify-between rounded-[1.35rem] border border-slate-200 bg-slate-50 px-4 py-3 text-left text-slate-900 transition hover:bg-slate-100",
        className,
      )}
      disabled={isNavigating}
      onClick={() => {
        setIsNavigating(true);
        router.push(href);
      }}
      type="button"
      variant="ghost"
    >
      <div>
        <p className="text-sm text-slate-900">
          {isNavigating ? pendingLabel : label}
        </p>
        <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">
          {isNavigating ? pendingNote : note}
        </p>
      </div>
      {isNavigating ? (
        <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" />
      ) : (
        <ArrowUpRight className="h-4 w-4 shrink-0" />
      )}
    </Button>
  );
}

function getTargetPath(href: string) {
  if (href.startsWith("#")) {
    return null;
  }

  const [targetPath] = href.split("#");

  return targetPath || null;
}
