"use client";

import { LoaderCircle, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

type DashboardSignOutButtonProps = {
  className?: string;
};

export function DashboardSignOutButton({
  className,
}: DashboardSignOutButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSignOut = () => {
    startTransition(async () => {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        return;
      }

      router.replace("/auth");
    });
  };

  return (
    <Button
      className={cn(
        "h-12 rounded-full border border-white/12 bg-white/8 px-6 text-white transition hover:bg-white/14",
        className,
      )}
      onClick={handleSignOut}
      type="button"
      variant="ghost"
    >
      {isPending ? (
        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="mr-2 h-4 w-4" />
      )}
      Sign Out
    </Button>
  );
}
