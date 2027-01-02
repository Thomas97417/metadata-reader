import { CheckCircleIcon } from "@heroicons/react/24/outline";
import type { Reading } from "@/hooks/use-metadata";
import MetadataDisplay from "../extract/metadata-display";
import { useWorkspace } from "@/context/workspace-context";
import { fileSize } from "@/lib/utils";

export default function CleanSummary({
  original,
  copy,
}: {
  original: Reading;
  copy: Reading;
}) {
  const { active } = useWorkspace();
  if (active.status !== "done") return null;
  const { report, cleaned } = active;
  const removed = [...report.removed];
  if (original.generation && !copy.generation) {
    if (original.generation.positive || original.generation.negative)
      removed.push("Prompts");
    if (original.generation.settings.length) removed.push("Generation settings");
  }
  if (
    Object.keys(original.metadata ?? {}).some((key) =>
      /^(GPS|latitude|longitude)/.test(key),
    )
  ) {
    removed.push("GPS");
  }
  const after = copy.metadata ?? {};
  const beforeSize = fileSize(active.file.size);
  const afterSize = fileSize(cleaned.size);
  const delta = cleaned.size - active.file.size;
  const change = delta
    ? delta.toLocaleString("en-US", { signDisplay: "always" }) + " B"
    : "unchanged";
  const sizes =
    beforeSize !== afterSize
      ? beforeSize + " → " + afterSize
      : afterSize + " (" + change + ")";
  const rows = [
    ["Removed", removed.join(", ") || "No removable blocks found"],
    ["Preserved", report.retained.join(", ")],
    ["Filename", cleaned.name],
    ["File size", sizes],
  ];
  return (
    <div className="text-sm">
      <h2
        role="status"
        className="flex items-center gap-2 text-base font-semibold tracking-tight text-success sm:text-lg"
      >
        <CheckCircleIcon className="size-5" />
        Cleaned copy ready
      </h2>
      <p className="mt-1 leading-relaxed text-muted-foreground">
        Verified. The encoded image data is unchanged.
      </p>
      {report.keptOriginalProfile && (
        <p className="mt-3 rounded-xl bg-primary/10 px-3 py-2 leading-relaxed">
          The original ICC color profile was kept. It may still contain device or creator
          details.
        </p>
      )}
      <dl className="mt-2 divide-y border-y sm:mt-4">
        {rows.map(([label, value]) => (
          <div
            className="flex min-h-9 items-baseline justify-between gap-4 py-2 sm:min-h-10"
            key={label}
          >
            <dt className="shrink-0 text-muted-foreground">{label}</dt>
            <dd className="text-right wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      {!!Object.keys(after).length && (
        <details>
          <summary className="cursor-pointer py-3 text-muted-foreground">
            Image properties
          </summary>
          <MetadataDisplay content={JSON.stringify(after, null, 2)} />
        </details>
      )}
    </div>
  );
}
