"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/buttons/button";

export default function MetadataDisplay({ content }: { content: string }) {
  const [expanded, setExpanded] = useState(false);
  const long = content.length > 1500 || content.split("\n").length > 24;
  return (
    <>
      <pre
        id="metadata-content"
        className={cn(
          "w-full rounded-xl bg-muted/70 p-4 font-mono text-[13px] leading-relaxed break-all whitespace-pre-wrap",
          long && !expanded && "mask-bottom max-h-[28em] overflow-hidden",
        )}
      >
        {content}
      </pre>
      {long && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-2 w-full"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-controls="metadata-content"
        >
          {expanded
            ? "Show less"
            : `Show all (${content.length.toLocaleString()} characters)`}
          <ChevronDownIcon
            className={cn("transition-transform", expanded && "rotate-180")}
          />
        </Button>
      )}
    </>
  );
}
