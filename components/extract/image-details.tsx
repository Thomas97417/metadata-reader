"use client";

import { useState } from "react";
import {
  ArrowPathIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExclamationCircleIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import { useWorkspace, type WorkspaceImage } from "@/context/workspace-context";
import { useMetadata } from "@/hooks/use-metadata";
import { Button } from "@/components/ui/buttons/button";
import ImageUploader from "./image-uploader";
import MetadataTabs from "./metadata-tabs";
import ContactBubble from "./contact-bubble";

function BatchNavigation({ item }: { item: WorkspaceImage }) {
  const { images, inspect } = useWorkspace();
  const index = images.indexOf(item);
  return (
    <div className="mb-6 flex items-center justify-between gap-2">
      <Button variant="outline" size="sm" onClick={() => inspect(null)}>
        <Squares2X2Icon /> All images
      </Button>
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Button
          size="icon"
          variant="ghost"
          aria-label="Previous image"
          disabled={index === 0}
          onClick={() => inspect(images[index - 1].id)}
        >
          <ChevronLeftIcon />
        </Button>
        <span className="tabular-nums" aria-live="polite">
          {index + 1} of {images.length}
        </span>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Next image"
          disabled={index === images.length - 1}
          onClick={() => inspect(images[index + 1].id)}
        >
          <ChevronRightIcon />
        </Button>
      </div>
    </div>
  );
}

export default function ImageDetails({ item }: { item: WorkspaceImage }) {
  const { images } = useWorkspace();
  const [showOriginal, setShowOriginal] = useState(false);
  const source = showOriginal ? item.file : (item.cleaned ?? item.file);
  const showingCopy = source === item.cleaned;
  const result = useMetadata(source);
  const metadata = result?.metadata;
  const isExample = metadata?.Software === "Metadata Reader sample";
  const novelAI =
    metadata?.Software === "NovelAI" || String(metadata?.Source).startsWith("NovelAI");
  const kind =
    novelAI && typeof metadata?.Comment === "string"
      ? "novelai"
      : typeof metadata?.parameters === "string"
        ? "parameters"
        : typeof metadata?.prompt === "string"
          ? "prompt"
          : null;
  const raw = kind === "novelai" ? metadata?.Comment : kind && metadata?.[kind];
  const generator =
    kind === "parameters"
      ? "AUTOMATIC1111"
      : kind === "prompt"
        ? "ComfyUI"
        : kind === "novelai"
          ? "NovelAI"
          : null;

  return (
    <div className="py-9 md:py-14">
      {images.length > 1 && <BatchNavigation item={item} />}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-[clamp(2.2rem,4vw,3.8rem)]">
          Image <em>details.</em>
        </h1>
        <ContactBubble />
      </div>
      <div className="grid items-start gap-6 md:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.35fr)] lg:gap-8">
        <aside className="min-w-0 md:sticky md:top-6">
          <ImageUploader
            item={item}
            source={source}
            label={isExample ? "Example" : generator}
            onVersionChange={setShowOriginal}
          />
          {isExample && (
            <p className="mt-4 px-2 text-sm leading-relaxed text-muted-foreground">
              This sample includes illustrative generation settings so you can explore the
              reader.
            </p>
          )}
        </aside>
        <section
          className="panel min-w-0 p-4 sm:p-6 lg:p-7"
          aria-label="Extracted metadata"
          aria-live="polite"
        >
          {!result ? (
            <p className="flex min-h-64 items-center justify-center gap-2 text-muted-foreground">
              <ArrowPathIcon className="size-5 animate-spin" /> Reading metadata…
            </p>
          ) : result.status === "error" ? (
            <div
              className="flex min-h-64 flex-col items-center justify-center gap-3 text-center"
              role="alert"
            >
              <ExclamationCircleIcon className="size-9 text-primary" />
              <p>We couldn’t read this file. Try another PNG, JPEG or WebP.</p>
            </div>
          ) : (
            <MetadataTabs
              key={showingCopy ? "copy" : "original"}
              metadata={result.metadata}
              cleaned={showingCopy}
              parametersSections={
                typeof raw === "string" ? raw.replace(/\uFFFD/g, " ") : ""
              }
              kindOfPrompt={kind}
            />
          )}
        </section>
      </div>
    </div>
  );
}
