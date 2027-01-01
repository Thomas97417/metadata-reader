"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bars3BottomLeftIcon,
  CircleStackIcon,
  CodeBracketIcon,
} from "@heroicons/react/24/outline";
import type { Metadata } from "@/lib/types";
import CopyToClipboard from "@/components/ui/copy-to-clipboard";
import MetadataDisplay from "./metadata-display";
import ParametersDetails from "./parameters-details";

type MetadataTabsProps = {
  metadata: Metadata | null;
  parametersSections: string;
  kindOfPrompt: "prompt" | "parameters" | "novelai" | null;
};

export default function MetadataTabs({
  metadata,
  parametersSections,
  kindOfPrompt,
}: MetadataTabsProps) {
  const hasPrompts = !!kindOfPrompt && !!parametersSections;
  const [raw, setRaw] = useState(!hasPrompts);
  if (!metadata || !Object.keys(metadata).length) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-center sm:px-6">
        <CircleStackIcon className="mb-2 size-9 text-muted-foreground" />
        <h2 className="text-xl font-medium tracking-tight">No metadata found</h2>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Try the original file. Many sites remove embedded data when you share or download
          an image.
        </p>
        <Link href="/faq" className="text-sm font-medium text-primary hover:underline">
          Read the FAQ
        </Link>
      </div>
    );
  }

  const content = raw
    ? JSON.stringify(metadata, null, 2).replace(/\uFFFD/g, " ")
    : parametersSections;
  const tabClass =
    "flex items-center gap-1.5 rounded-full px-3 py-2.5 text-[13px] font-medium tracking-tight text-muted-foreground hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background sm:gap-2 sm:px-5 sm:text-sm";
  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-1 border-b pb-4">
        <div className="flex gap-0.5" role="group" aria-label="Metadata view">
          {hasPrompts && (
            <button
              type="button"
              onClick={() => setRaw(false)}
              aria-pressed={!raw}
              className={tabClass}
            >
              <Bars3BottomLeftIcon className="hidden size-4 sm:block" /> Prompts
            </button>
          )}
          <button
            type="button"
            onClick={() => setRaw(true)}
            aria-pressed={raw}
            className={tabClass}
          >
            <CodeBracketIcon className="hidden size-4 sm:block" />
            Raw data
          </button>
        </div>
        <CopyToClipboard key={String(raw)} label="Copy all" value={content} showLabel />
      </div>
      {raw ? (
        <MetadataDisplay content={content} />
      ) : (
        <ParametersDetails
          metadata={metadata}
          parametersSections={parametersSections}
          kindOfPrompt={kindOfPrompt}
        />
      )}
    </div>
  );
}
