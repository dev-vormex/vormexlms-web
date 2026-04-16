"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, LoaderCircle } from "lucide-react";

const ButtonWithIconDemo = () => {
  const router = useRouter();
  const [isCheckingAccess, setIsCheckingAccess] = useState(false);

  useEffect(() => {
    router.prefetch("/auth");
  }, [router]);

  return (
    <div className="flex flex-col items-start gap-3">
      <Button
        aria-busy={isCheckingAccess}
        className={`group relative h-12 w-fit cursor-pointer overflow-hidden rounded-full p-1 ps-6 text-sm font-medium transition-all duration-500 ${
          isCheckingAccess
            ? "pe-6"
            : "pe-14 hover:pe-6 hover:ps-14"
        }`}
        disabled={isCheckingAccess}
        onClick={() => {
          setIsCheckingAccess(true);
          router.push("/auth");
        }}
        type="button"
      >
        <span className="relative z-10 transition-all duration-500">
          {isCheckingAccess ? "Checking Access" : "Let's Collaborate"}
        </span>
        <div
          className={`absolute right-1 flex h-10 w-10 items-center justify-center rounded-full bg-background text-foreground transition-all duration-500 ${
            isCheckingAccess
              ? ""
              : "group-hover:right-[calc(100%-44px)] group-hover:rotate-45"
          }`}
        >
          {isCheckingAccess ? (
            <LoaderCircle className="animate-spin" size={16} />
          ) : (
            <ArrowUpRight size={16} />
          )}
        </div>
      </Button>

      {isCheckingAccess ? (
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Verifying your session and opening the right workspace.
        </p>
      ) : null}
    </div>
  );
};

export default ButtonWithIconDemo;
