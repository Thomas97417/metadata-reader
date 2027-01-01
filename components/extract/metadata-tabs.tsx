"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bars3BottomLeftIcon,
  CheckCircleIcon,
  CircleStackIcon,
  CodeBracketIcon,
} from "@heroicons/react/24/outline";
import type { Metadata } from "@/lib/types";
import CopyToClipboard from "@/components/ui/copy-to-clipboard";
import MetadataDisplay from "./metadata-display";
import ParametersDetails from "./parameters-details";

type MetadataTabsProps = {
  metadata: Metadata | null;
  cleaned: boolean;
  parametersSections: string;
  kindOfPrompt: "prompt" | "parameters" | "novelai" | null;
};

const pngProperties = new Set([
  "ImageWidth",
  "ImageHeight",
  "BitDepth",
  "ColorType",
  "Compression",
  "Filter",
  "Interlace",
]);

export default function MetadataTabs({
  metadata,
  cleaned,
  parametersSections,
  kindOfPrompt,
}: MetadataTabsProps) {
  const hasPrompts = !!kindOfPrompt && !!parametersSections;
  const [raw, setRaw] = useState(!hasPrompts);
  if (!metadata || !Object.keys(metadata).length) {
    if (cleaned) {
      return (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
          <CheckCircleIcon className="size-10 text-success" />
          <h2 className="text-xl font-medium tracking-tight">No metadata found</h2>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            We checked the cleaned copy. Select Original to compare it with your source
            file.
          </p>
        </div>
      );
    }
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

  const onlyProperties = Object.keys(metadata).every((key) => pngProperties.has(key));
  const content = raw
    ? JSON.stringify(metadata, null, 2).replace(/\uFFFD/g, " ")
    : parametersSections;
  const tabClass =
    "flex items-center gap-1.5 rounded-full px-3 py-2.5 text-[13px] font-medium tracking-tight text-muted-foreground hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background sm:gap-2 sm:px-5 sm:text-sm";
  return (
    <div>
      {cleaned && (
        <div className="mb-5 flex items-start gap-3 rounded-xl bg-muted/70 p-4">
          {onlyProperties ? (
            <CheckCircleIcon className="size-5 shrink-0 text-success" />
          ) : (
            <CircleStackIcon className="size-5 shrink-0 text-primary" />
          )}
          <div>
            <h2 className="text-sm font-semibold">
              {onlyProperties
                ? "Only image properties found"
                : "Data found in the cleaned copy"}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {onlyProperties
                ? "The remaining fields describe how the image is stored, including its dimensions and color depth."
                : "Review the remaining fields below before sharing this file."}
            </p>
          </div>
        </div>
      )}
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
