import * as React from "react";
import { cn } from "@/lib/company";

type Tone = "amber" | "slate" | "emerald" | "blue" | "red";

const toneClasses: Record<Tone, string> = {
  amber: "bg-amber-100 text-amber-900 border-amber-200",
  slate: "bg-slate-100 text-slate-800 border-slate-200",
  emerald: "bg-emerald-100 text-emerald-900 border-emerald-200",
  blue: "bg-blue-100 text-blue-900 border-blue-200",
  red: "bg-red-100 text-red-900 border-red-200",
};

export function Badge({
  children,
  tone = "slate",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
