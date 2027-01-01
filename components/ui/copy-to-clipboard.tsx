"use client";

import { useState } from "react";
import {
  CheckIcon,
  ClipboardDocumentIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

export default function CopyToClipboard({
  value,
  label,
  showLabel = false,
}: {
  value: string;
  label: string;
  showLabel?: boolean;
}) {
  const [status, setStatus] = useState<"copied" | "failed" | null>(null);
  const feedback =
    status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : label;
  const Icon =
    status === "copied"
      ? CheckIcon
      : status === "failed"
        ? ExclamationCircleIcon
        : ClipboardDocumentIcon;

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus(null), 1800);
  }

  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={feedback}
            onClick={copy}
            disabled={!value || !!status}
            className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:text-primary"
          >
            <Icon className="size-[1.1rem]" />
            <span className={showLabel ? "hidden sm:inline" : "sr-only"} aria-live="polite">
              {feedback}
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent>{feedback}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
