"use client";

import { motion } from "framer-motion";
import {
  Blocks,
  ChevronsUpDown,
  Code2,
  Gift,
  GraduationCap,
  Layout,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  MessageSquareText,
  MessagesSquare,
  Settings,
  UserCircle,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type MouseEvent } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { startCodeVXLoader } from "@/lib/codevx-loader-session";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type SessionNavBarProps = {
  userEmail?: string | null;
};

const sidebarVariants = {
  open: {
    width: "15rem",
  },
  closed: {
    width: "3.05rem",
  },
};

const contentVariants = {
  open: { display: "block", opacity: 1 },
  closed: { display: "block", opacity: 1 },
};

const variants = {
  open: {
    x: 0,
    opacity: 1,
    transition: {
      x: { stiffness: 1000, velocity: -100 },
    },
  },
  closed: {
    x: -20,
    opacity: 0,
    transition: {
      x: { stiffness: 100 },
    },
  },
};

const transitionProps = {
  type: "tween" as const,
  ease: "easeOut" as const,
  duration: 0.12,
  staggerChildren: 0,
};

const staggerVariants = {
  open: {
    transition: { staggerChildren: 0, delayChildren: 0 },
  },
};

export function SessionNavBar({ userEmail = null }: SessionNavBarProps) {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const accountEmail = userEmail ?? "andrew@usehindsight.com";
  const accountName = userEmail ? getDisplayName(userEmail) : "Andrew Luo";
  const accountInitials = userEmail ? getInitials(userEmail) : "AL";
  const currentCourseHref =
    pathname?.startsWith("/courses/") && pathname !== "/courses"
      ? pathname
      : "/courses";
  const currentLessonHref = pathname?.startsWith("/lessons/")
    ? pathname
    : "/courses";
  const currentAssignmentHref = pathname?.startsWith("/assignments/")
    ? pathname
    : "/courses";
  const currentManageCourseHref = pathname?.startsWith("/manage/courses/")
    ? pathname
    : "/manage";
  const isRoutePending = Boolean(pendingHref);

  useEffect(() => {
    if (!pendingHref || !pathname) {
      return;
    }

    if (pathname === pendingHref) {
      setPendingHref(null);
    }
  }, [pathname, pendingHref]);

  useEffect(() => {
    if (!pendingHref) {
      return;
    }

    const timer = window.setTimeout(() => {
      setPendingHref(null);
    }, 8000);

    return () => window.clearTimeout(timer);
  }, [pendingHref]);

  function handleSignOut() {
    startTransition(async () => {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        return;
      }

      router.replace("/auth");
    });
  }

  function canHandleSidebarNavigation(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return false;
    }

    return true;
  }

  function handleSidebarNavigation(
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) {
    if (!canHandleSidebarNavigation(event)) {
      return;
    }

    event.preventDefault();

    if (pathname === href) {
      return;
    }

    setPendingHref(href);
    router.push(href);
  }

  function handleCodeVXNavigation(event: MouseEvent<HTMLAnchorElement>) {
    if (!canHandleSidebarNavigation(event)) {
      return;
    }

    event.preventDefault();

    if (pathname?.startsWith("/codevx")) {
      return;
    }

    setPendingHref("/codevx");
    startCodeVXLoader();

    router.push("/codevx");
  }

  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-[70] h-0.5 overflow-hidden transition-opacity duration-150",
          isRoutePending ? "opacity-100" : "opacity-0",
        )}
      >
        <div className="route-progress-bar h-full w-1/3 bg-blue-600" />
      </div>

      <motion.div
        animate={isCollapsed ? "closed" : "open"}
        className={cn(
          "sidebar fixed left-0 z-40 hidden h-full shrink-0 border-r xl:block",
        )}
        initial={isCollapsed ? "closed" : "open"}
        onMouseEnter={() => setIsCollapsed(false)}
        onMouseLeave={() => setIsCollapsed(true)}
        transition={transitionProps}
        variants={sidebarVariants}
      >
        <motion.div
          className="relative z-40 flex h-full shrink-0 flex-col bg-white text-muted-foreground transition-all dark:bg-black"
          variants={contentVariants}
        >
          <motion.ul
            className="flex h-full flex-col"
            variants={staggerVariants}
          >
            <div className="flex grow flex-col items-center">
              <div className="flex h-[54px] w-full shrink-0 border-b p-2">
                <div className="mt-[1.5px] flex w-full">
                  <DropdownMenu modal={false}>
                    <DropdownMenuTrigger
                      asChild
                      className="w-full"
                    >
                      <Button
                        className="flex w-fit items-center gap-2 px-2"
                        size="sm"
                        variant="ghost"
                      >
                        <Avatar className="size-4 rounded">
                          <AvatarFallback>O</AvatarFallback>
                        </Avatar>
                        <motion.li
                          className="flex w-fit items-center gap-2"
                          variants={variants}
                        >
                          {!isCollapsed && (
                            <>
                              <p className="text-sm font-medium">Organization</p>
                              <ChevronsUpDown className="h-4 w-4 text-muted-foreground/50" />
                            </>
                          )}
                        </motion.li>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuItem
                        asChild
                        className="flex items-center gap-2"
                      >
                        <Link
                          href="/dashboard"
                          onClick={(event) => handleSidebarNavigation(event, "/dashboard")}
                        >
                          <LayoutDashboard className="h-4 w-4" /> Dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="flex items-center gap-2"
                      >
                        <Link
                          href="/courses"
                          onClick={(event) => handleSidebarNavigation(event, "/courses")}
                        >
                          <GraduationCap className="h-4 w-4" /> My learnings
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link
                          className="flex items-center gap-2"
                          href="/vormex-ai"
                          onClick={(event) => handleSidebarNavigation(event, "/vormex-ai")}
                        >
                          <VormexAIIcon className="h-4 w-4" />
                          Vormex-AI
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="flex items-center gap-2"
                      >
                        <Link
                          href="/gifts"
                          onClick={(event) => handleSidebarNavigation(event, "/gifts")}
                        >
                          <Gift className="h-4 w-4" /> Gifts
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link
                          className="flex items-center gap-2"
                          href="/codevx"
                          onClick={handleCodeVXNavigation}
                        >
                          <Code2 className="h-4 w-4" />
                          CodeVX
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link
                          className="flex items-center gap-2"
                          href="/manage"
                          onClick={(event) => handleSidebarNavigation(event, "/manage")}
                        >
                          <Blocks className="h-4 w-4" />
                          Manage workspace
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className="flex h-full w-full flex-col">
                <div className="flex grow flex-col gap-4">
                  <ScrollArea className="h-16 grow p-2">
                    <div className={cn("flex w-full flex-col gap-1")}>
                    <Link
                      className={cn(
                        "flex h-8 w-full flex-row items-center rounded-md px-2 py-1.5 transition hover:bg-muted hover:text-primary",
                        pathname?.includes("dashboard") && "bg-muted text-blue-600",
                      )}
                      href="/dashboard"
                      onClick={(event) => handleSidebarNavigation(event, "/dashboard")}
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      <motion.li variants={variants}>
                        {!isCollapsed && (
                          <p className="ml-2 text-sm font-medium">Dashboard</p>
                        )}
                      </motion.li>
                    </Link>
                    <Link
                      className={cn(
                        "flex h-8 w-full flex-row items-center rounded-md px-2 py-1.5 transition hover:bg-muted hover:text-primary",
                        pathname?.startsWith("/vormex-ai") && "bg-muted text-blue-600",
                      )}
                      href="/vormex-ai"
                      onClick={(event) => handleSidebarNavigation(event, "/vormex-ai")}
                    >
                      <VormexAIIcon className="h-4 w-4" />
                      <motion.li variants={variants}>
                        {!isCollapsed && (
                          <div className="flex items-center gap-2">
                            <p className="ml-2 text-sm font-medium">Vormex-AI</p>
                          </div>
                        )}
                      </motion.li>
                    </Link>
                    <Link
                      className={cn(
                        "flex h-8 w-full flex-row items-center rounded-md px-2 py-1.5 transition hover:bg-muted hover:text-primary",
                        pathname === "/courses" && "bg-muted text-blue-600",
                      )}
                      href="/courses"
                      onClick={(event) => handleSidebarNavigation(event, "/courses")}
                    >
                      <GraduationCap className="h-4 w-4" />
                      <motion.li variants={variants}>
                        {!isCollapsed && (
                          <div className="flex items-center gap-2">
                            <p className="ml-2 text-sm font-medium">
                              My learnings
                            </p>
                          </div>
                        )}
                      </motion.li>
                    </Link>
                    <Link
                      className={cn(
                        "flex h-8 w-full flex-row items-center rounded-md px-2 py-1.5 transition hover:bg-muted hover:text-primary",
                        pathname?.startsWith("/codevx") && "bg-muted text-blue-600",
                      )}
                      href="/codevx"
                      onClick={handleCodeVXNavigation}
                    >
                      <Code2 className="h-4 w-4" />
                      <motion.li variants={variants}>
                        {!isCollapsed && (
                          <div className="flex items-center gap-2">
                            <p className="ml-2 text-sm font-medium">CodeVX</p>
                          </div>
                        )}
                      </motion.li>
                    </Link>
                    <Link
                      className={cn(
                        "flex h-8 flex-row items-center rounded-md px-2 py-1.5 transition hover:bg-muted hover:text-primary",
                        pathname?.startsWith("/courses/") &&
                          pathname !== "/courses" &&
                          "bg-muted text-blue-600",
                      )}
                      href={currentCourseHref}
                      onClick={(event) => handleSidebarNavigation(event, currentCourseHref)}
                    >
                      <Layout className="h-4 w-4" />
                      <motion.li variants={variants}>
                        {!isCollapsed && (
                          <div className="ml-2 flex items-center gap-2">
                            <p className="text-sm font-medium">Current Course</p>
                            <Badge
                              className={cn(
                                "flex h-fit w-fit items-center gap-1.5 rounded border-none bg-blue-50 px-1.5 text-blue-600 dark:bg-blue-700 dark:text-blue-300",
                              )}
                              variant="outline"
                            >
                              LIVE
                            </Badge>
                          </div>
                        )}
                      </motion.li>
                    </Link>
                    <Separator className="w-full" />
                    <Link
                      className={cn(
                        "flex h-8 w-full flex-row items-center rounded-md px-2 py-1.5 transition hover:bg-muted hover:text-primary",
                        pathname === "/manage" && "bg-muted text-blue-600",
                      )}
                      href="/manage"
                      onClick={(event) => handleSidebarNavigation(event, "/manage")}
                    >
                      <Blocks className="h-4 w-4" />
                      <motion.li variants={variants}>
                        {!isCollapsed && (
                          <p className="ml-2 text-sm font-medium">
                            Manage Workspace
                          </p>
                        )}
                      </motion.li>
                    </Link>
                    <Link
                      className={cn(
                        "flex h-8 w-full flex-row items-center rounded-md px-2 py-1.5 transition hover:bg-muted hover:text-primary",
                        pathname?.startsWith("/manage/courses/") &&
                          "bg-muted text-blue-600",
                      )}
                      href={currentManageCourseHref}
                      onClick={(event) => handleSidebarNavigation(event, currentManageCourseHref)}
                    >
                      <Settings className="h-4 w-4" />
                      <motion.li variants={variants}>
                        {!isCollapsed && (
                          <p className="ml-2 text-sm font-medium">
                            Course Editor
                          </p>
                        )}
                      </motion.li>
                    </Link>
                    <Link
                      className={cn(
                        "flex h-8 w-full flex-row items-center rounded-md px-2 py-1.5 transition hover:bg-muted hover:text-primary",
                        pathname?.startsWith("/lessons/") &&
                          "bg-muted text-blue-600",
                      )}
                      href={currentLessonHref}
                      onClick={(event) => handleSidebarNavigation(event, currentLessonHref)}
                    >
                      <MessagesSquare className="h-4 w-4" />
                      <motion.li variants={variants}>
                        {!isCollapsed && (
                          <p className="ml-2 text-sm font-medium">
                            Current Lesson
                          </p>
                        )}
                      </motion.li>
                    </Link>
                    <Separator className="w-full" />
                    <Link
                      className={cn(
                        "flex h-8 w-full flex-row items-center rounded-md px-2 py-1.5 transition hover:bg-muted hover:text-primary",
                        pathname?.startsWith("/assignments/") &&
                          "bg-muted text-blue-600",
                      )}
                      href={currentAssignmentHref}
                      onClick={(event) => handleSidebarNavigation(event, currentAssignmentHref)}
                    >
                      <MessageSquareText className="h-4 w-4" />
                      <motion.li variants={variants}>
                        {!isCollapsed && (
                          <p className="ml-2 text-sm font-medium">
                            Current Assignment
                          </p>
                        )}
                      </motion.li>
                    </Link>
                    <Link
                      className={cn(
                        "flex h-8 w-full flex-row items-center rounded-md px-2 py-1.5 transition hover:bg-muted hover:text-primary",
                        pathname?.startsWith("/auth") && "bg-muted text-blue-600",
                      )}
                      href="/auth"
                      onClick={(event) => handleSidebarNavigation(event, "/auth")}
                    >
                      <UserCircle className="h-4 w-4" />
                      <motion.li variants={variants}>
                        {!isCollapsed && (
                          <p className="ml-2 text-sm font-medium">Sign In</p>
                        )}
                      </motion.li>
                    </Link>
                    </div>
                  </ScrollArea>
                </div>
                <div className="flex flex-col p-2">
                  <Link
                    className="mt-auto flex h-8 w-full flex-row items-center rounded-md px-2 py-1.5 transition hover:bg-muted hover:text-primary"
                    href="/"
                    onClick={(event) => handleSidebarNavigation(event, "/")}
                  >
                    <Layout className="h-4 w-4 shrink-0" />
                    <motion.li variants={variants}>
                      {!isCollapsed && (
                        <p className="ml-2 text-sm font-medium">Landing Page</p>
                      )}
                    </motion.li>
                  </Link>
                  <div>
                    <DropdownMenu modal={false}>
                      <DropdownMenuTrigger className="w-full">
                        <div className="flex h-8 w-full flex-row items-center gap-2 rounded-md px-2 py-1.5 transition hover:bg-muted hover:text-primary">
                          <Avatar className="size-4">
                            <AvatarFallback>{accountInitials}</AvatarFallback>
                          </Avatar>
                          <motion.li
                            className="flex w-full items-center gap-2"
                            variants={variants}
                          >
                            {!isCollapsed && (
                              <>
                                <p className="text-sm font-medium">Account</p>
                                <ChevronsUpDown className="ml-auto h-4 w-4 text-muted-foreground/50" />
                              </>
                            )}
                          </motion.li>
                        </div>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent sideOffset={5}>
                        <div className="flex flex-row items-center gap-2 p-2">
                          <Avatar className="size-6">
                            <AvatarFallback>{accountInitials}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col text-left">
                            <span className="text-sm font-medium">
                              {accountName}
                            </span>
                            <span className="line-clamp-1 text-xs text-muted-foreground">
                              {accountEmail}
                            </span>
                          </div>
                        </div>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          asChild
                          className="flex items-center gap-2"
                        >
                          <Link
                            href="/dashboard"
                            onClick={(event) => handleSidebarNavigation(event, "/dashboard")}
                          >
                            <LayoutDashboard className="h-4 w-4" /> Dashboard
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          asChild
                          className="flex items-center gap-2"
                        >
                          <Link
                            href="/vormex-ai"
                            onClick={(event) => handleSidebarNavigation(event, "/vormex-ai")}
                          >
                            <VormexAIIcon className="h-4 w-4" /> Vormex-AI
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          asChild
                          className="flex items-center gap-2"
                        >
                          <Link
                            href="/courses"
                            onClick={(event) => handleSidebarNavigation(event, "/courses")}
                          >
                            <GraduationCap className="h-4 w-4" /> My learnings
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          asChild
                          className="flex items-center gap-2"
                        >
                          <Link
                            href="/codevx"
                            onClick={handleCodeVXNavigation}
                          >
                            <Code2 className="h-4 w-4" /> CodeVX
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="flex items-center gap-2"
                          onSelect={(event) => {
                            event.preventDefault();
                            handleSignOut();
                          }}
                        >
                          {isPending ? (
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                          ) : (
                            <LogOut className="h-4 w-4" />
                          )}{" "}
                          Sign out
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>
            </div>
          </motion.ul>
        </motion.div>
      </motion.div>
    </>
  );
}

function getInitials(email: string) {
  const [name] = email.split("@");
  const parts = name.split(/[._-]+/).filter(Boolean);

  if (parts.length === 0) {
    return "AL";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function getDisplayName(email: string) {
  const [name] = email.split("@");

  return name
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function VormexAIIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="12"
        cy="12"
        r="3.1"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <circle
        cx="12"
        cy="5.25"
        fill="currentColor"
        r="1.6"
      />
      <circle
        cx="17.25"
        cy="15.4"
        fill="currentColor"
        r="1.6"
      />
      <circle
        cx="6.75"
        cy="15.4"
        fill="currentColor"
        r="1.6"
      />
      <path
        d="M12 8.9V7.2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
      <path
        d="M14.55 14.1L16.2 14.95"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
      <path
        d="M9.45 14.1L7.8 14.95"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
      <path
        d="M8.9 10.5L6.95 9.55"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.35"
      />
      <path
        d="M15.1 10.5L17.05 9.55"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.35"
      />
      <path
        d="M12 18.1V20"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.35"
      />
      <path
        d="M4.65 12H6.35"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.35"
      />
      <path
        d="M17.65 12H19.35"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.35"
      />
    </svg>
  );
}
