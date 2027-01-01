"use client";

import {
  ArrowPathIcon,
  ArrowUpRightIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import { useImageContext } from "@/context/image-context";
import { useExample } from "@/hooks/use-example";
import { examples } from "@/data/examples";
import { ToolStart } from "@/components/ui/tool-start";
import ImageUploader from "./image-uploader";
import MetadataTabs from "./metadata-tabs";
import ContactBubble from "./contact-bubble";

export default function ImageDetails() {
  const { image, openImage } = useImageContext();
  const { inspectExample, error, loading } = useExample();

  if (!image) {
    return (
      <ToolStart tool="extract" onFiles={([file]) => openImage(file)}>
        <button
          type="button"
          className="flex items-center gap-1 font-medium text-primary hover:underline"
          disabled={loading}
          onClick={() => inspectExample(examples[0])}
        >
          {loading ? "Opening…" : "Try an example"}{" "}
          <ArrowUpRightIcon className="size-4" strokeWidth={2} />
        </button>
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </ToolStart>
    );
  }

  const { metadata } = image;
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
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-[clamp(2.2rem,4vw,3.8rem)]">
          Image <em>details.</em>
        </h1>
        <ContactBubble />
      </div>
      <div className="grid items-start gap-6 md:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.35fr)] lg:gap-8">
        <aside className="min-w-0 md:sticky md:top-6">
          <ImageUploader key={image.preview} label={isExample ? "Example" : generator} />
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
          {image.status === "reading" ? (
            <p className="flex min-h-64 items-center justify-center gap-2 text-muted-foreground">
              <ArrowPathIcon className="size-5 animate-spin" /> Reading metadata…
            </p>
          ) : image.status === "error" ? (
            <div
              className="flex min-h-64 flex-col items-center justify-center gap-3 text-center"
              role="alert"
            >
              <ExclamationCircleIcon className="size-9 text-primary" />
              <p>We couldn’t read this file. Try another PNG, JPEG or WebP.</p>
            </div>
          ) : (
            <MetadataTabs
              key={image.preview}
              metadata={metadata}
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
