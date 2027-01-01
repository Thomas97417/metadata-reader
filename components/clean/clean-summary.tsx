import {
  CheckCircleIcon,
  CheckIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import type { Reading } from "@/hooks/use-metadata";
import MetadataDisplay from "../extract/metadata-display";
import FileSuffix from "./file-suffix";
import { useWorkspace } from "@/context/workspace-context";
import { fileSize, cn } from "@/lib/utils";

const properties = new Set([
  "ImageWidth",
  "ImageHeight",
  "BitDepth",
  "ColorType",
  "Compression",
  "Filter",
  "Interlace",
]);
function embeddedFields(data: Reading) {
  return Object.keys(data.metadata ?? {}).filter((key) => !properties.has(key));
}

export default function CleanSummary({
  original,
  copy,
}: {
  original: Reading;
  copy: Reading;
}) {
  const { active } = useWorkspace();
  if (!active.cleaned) return null;
  const remaining = embeddedFields(copy);
  const unreadable = copy.status === "error";
  const review = unreadable || remaining.length > 0;
  const Icon = review ? ExclamationCircleIcon : CheckCircleIcon;
  const after = copy.metadata ?? {};
  const removed = embeddedFields(original).filter((key) => !Object.hasOwn(after, key));
  const groups: string[] = [];
  if (original.generation && !copy.generation && !unreadable) {
    const { positive, negative, settings } = original.generation;
    if (positive || negative) groups.push(negative ? "Prompts" : "Prompt");
    if (settings.length) groups.push("Generation settings");
  }
  if (removed.includes("_xmpRaw")) groups.push("XMP data");
  if (!groups.length && removed.length)
    groups.push(removed.length + " embedded field" + (removed.length > 1 ? "s" : ""));

  const status = unreadable
    ? "We couldn’t verify this copy."
    : remaining.length
      ? "Review the fields still detected below."
      : Object.keys(after).length
        ? "Only image properties found."
        : "No metadata found in the copy.";
  return (
    <div className="text-sm">
      <h2
        className={cn(
          "flex items-center gap-2 text-base font-semibold tracking-tight sm:text-lg",
          review ? "text-primary" : "text-success",
        )}
      >
        <Icon className="size-5" />
        {review ? "Check cleaned copy" : "Cleaned copy ready"}
      </h2>
      <p className="mt-1 leading-relaxed text-muted-foreground">
        {status} Your original is unchanged.
      </p>
      <div className="mt-2 sm:mt-4 divide-y border-t">
        {!unreadable &&
          groups.map((group) => (
            <div
              className="flex min-h-9 sm:min-h-10 items-center justify-between gap-2"
              key={group}
            >
              {group}
              <span className="flex items-center gap-1 text-[13px] text-success">
                <CheckIcon className="size-4" />
                Removed
              </span>
            </div>
          ))}
        <div className="flex min-h-9 sm:min-h-10 items-center justify-between gap-2">
          File size{" "}
          <span className="text-muted-foreground">
            {fileSize(active.file.size)} → {fileSize(active.cleaned.size)}
          </span>
        </div>
        <FileSuffix />
      </div>
      {!!Object.keys(after).length && (
        <details open={!!remaining.length} className="border-t">
          <summary className="cursor-pointer py-3 text-muted-foreground">
            {remaining.length ? "Remaining fields" : "Image properties"}
          </summary>
          <MetadataDisplay content={JSON.stringify(after, null, 2)} />
        </details>
      )}
    </div>
  );
}
