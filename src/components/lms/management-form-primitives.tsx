import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

import { cn } from "@/lib/utils";

const baseControlClassName =
  "w-full rounded-[1.15rem] border border-white/10 bg-slate-950/36 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-cyan-200/40";

export function ManagementFormCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[1.65rem] border border-white/10 bg-slate-950/28 p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function ManagementField({
  children,
  hint,
  htmlFor,
  label,
}: {
  children: ReactNode;
  hint?: string;
  htmlFor: string;
  label: string;
}) {
  return (
    <div className="grid gap-3">
      <label
        className="text-xs uppercase tracking-[0.24em] text-white/45"
        htmlFor={htmlFor}
      >
        {label}
      </label>
      {children}
      {hint ? (
        <p className="text-sm leading-relaxed text-white/54">{hint}</p>
      ) : null}
    </div>
  );
}

export function ManagementInput({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(baseControlClassName, className)}
      {...props}
    />
  );
}

export function ManagementTextarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        `${baseControlClassName} min-h-[180px] resize-y`,
        className,
      )}
      {...props}
    />
  );
}

export function ManagementSelect({
  children,
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(baseControlClassName, className)}
      {...props}
    >
      {children}
    </select>
  );
}

export function ManagementCheckbox({
  checked,
  hint,
  id,
  label,
  onChange,
}: {
  checked: boolean;
  hint?: string;
  id: string;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label
      className="flex items-start gap-3 rounded-[1.15rem] border border-white/10 bg-slate-950/24 p-4"
      htmlFor={id}
    >
      <input
        checked={checked}
        className="mt-1 h-4 w-4 rounded border-white/20 bg-transparent accent-cyan-200"
        id={id}
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      <span>
        <span className="block text-sm text-white/82">{label}</span>
        {hint ? (
          <span className="mt-1 block text-sm leading-relaxed text-white/54">
            {hint}
          </span>
        ) : null}
      </span>
    </label>
  );
}

export function ManagementNotice({
  children,
  tone,
}: {
  children: ReactNode;
  tone: "error" | "success";
}) {
  return (
    <p
      aria-live="polite"
      className={tone === "success" ? "text-emerald-100/80" : "text-amber-100/80"}
    >
      {children}
    </p>
  );
}
