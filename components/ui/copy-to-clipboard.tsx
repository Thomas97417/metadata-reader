"use client";

import { useState, type ReactNode } from "react";
import {
  CheckIcon,
  Square2StackIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";

export default function CopyToClipboard({
  value,
  label,
  children,
  className,
}: {
  value: string;
  label?: string;
  children?: ReactNode;
  className?: string;
}) {
  const [status, setStatus] = useState<"copied" | "failed" | null>(null);
  const feedback =
    status === "copied"
      ? "Copied"
      : status === "failed"
        ? "Copy failed"
        : (label ?? "Copy");
  const Icon =
    status === "copied"
      ? CheckIcon
      : status === "failed"
        ? ExclamationCircleIcon
        : Square2StackIcon;
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus(null), 1600);
  }
  return (
    <button
      type="button"
      aria-label={label}
      title={feedback}
      onClick={copy}
      disabled={!value || !!status}
      className={cn(
        "inline-flex min-h-8 min-w-0 items-center justify-center gap-1.5 rounded-full px-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      {!label && <span className="sr-only">Copy </span>}
      {children}
      <Icon
        className={cn(
          "size-4 shrink-0",
          status === "copied" && "text-success",
          status === "failed" && "text-destructive",
        )}
      />
      <span className="sr-only" aria-live="polite">
        {status ? feedback : ""}
      </span>
    </button>
  );
}
