import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  CodeBracketIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import { useWorkspace } from "@/context/workspace-context";
import { type Reading, useMetadata } from "@/hooks/use-metadata";
import { Button, buttonVariants } from "../ui/buttons/button";
import { ScanIcon, EraserIcon } from "../ui/tool-icons";
import CopyToClipboard from "../ui/copy-to-clipboard";
import CleanSummary from "../clean/clean-summary";
import RawData from "./raw-data";
import ParametersDetails from "./parameters-details";

const highlights = [
  "Make",
  "Model",
  "LensModel",
  "DateTimeOriginal",
  "latitude",
  "longitude",
  "GPSLatitude",
  "GPSLongitude",
  "ISO",
  "ExposureTime",
  "FNumber",
  "ImageWidth",
  "ImageHeight",
];

function Extract({ reading }: { reading: Reading }) {
  const [expanded, setExpanded] = useState(false);
  if (reading.generation) return <ParametersDetails data={reading.generation} />;
  const metadata = reading.metadata ?? {};
  const entries = Object.keys(metadata);
  if (!entries.length)
    return (
      <div className="my-auto py-6">
        <h2 className="text-lg font-semibold tracking-tight">No readable metadata</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Some sites strip metadata on upload. Clean image also checks for embedded data the
          reader can’t display.
        </p>
        <Link
          href="/faq"
          className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
        >
          Read the FAQ
        </Link>
      </div>
    );
  const ordered = [
    ...highlights.filter((key) => Object.hasOwn(metadata, key)),
    ...entries.filter((key) => !highlights.includes(key)),
  ];
  return (
    <>
      <dl className="divide-y">
        {(expanded ? ordered : ordered.slice(0, 7)).map((key) => {
          const value = metadata[key];
          const text = typeof value === "object" ? JSON.stringify(value) : String(value);
          return (
            <div
              key={key}
              className="flex min-w-0 items-center justify-between gap-3 py-1 text-sm"
            >
              <dt className="w-[36%] text-muted-foreground wrap-anywhere">{key}</dt>
              <dd className="flex min-w-0 flex-1 items-center justify-end gap-1">
                <span className="line-clamp-3 text-right wrap-anywhere">{text}</span>
                <CopyToClipboard value={text} label={"Copy " + key} className="shrink-0" />
              </dd>
            </div>
          );
        })}
      </dl>
      {entries.length > 7 && (
        <Button
          variant="ghost"
          size="sm"
          className="self-center text-muted-foreground"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show less" : "Show all " + entries.length + " fields"}
        </Button>
      )}
    </>
  );
}

function ProfileReview() {
  const { active, keepProfileAndClean, cancelProfileReview, isProcessing } = useWorkspace();
  return (
    <section className="min-w-0 self-center py-3" aria-labelledby="profile-title">
      <div role="alert">
        <h2
          id="profile-title"
          className="flex items-center gap-2 text-lg font-semibold tracking-tight"
        >
          <ExclamationCircleIcon className="size-5 shrink-0 text-primary" />
          Keep the color profile?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Editing the ICC profile in{" "}
          <strong className="font-medium text-foreground wrap-anywhere">
            {active.file.name}
          </strong>{" "}
          could change the colors. You can keep it and clean the rest of the image. The
          profile may still contain device or creator details.
        </p>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          variant="outline"
          className="grow px-3"
          onClick={cancelProfileReview}
          disabled={isProcessing}
        >
          Cancel
        </Button>
        <Button className="grow px-3" onClick={keepProfileAndClean} disabled={isProcessing}>
          Keep profile &amp; clean
        </Button>
      </div>
    </section>
  );
}

export default function MetadataTabs({ original }: { original: Reading | null }) {
  const { active, panel, setPanel, clean, saveCopy, isProcessing } = useWorkspace();
  const copy = useMetadata(active.cleaned);
  const tab = panel === "cleaned" && !active.cleaned ? "extract" : panel;
  const checking = tab === "cleaned";
  const copyText = useMemo(() => {
    if (tab === "cleaned" || !original?.metadata) return "";
    if (tab === "extract" && original.generation) return original.generation.raw;
    if (!Object.keys(original.metadata).length) return "";
    const json = JSON.stringify(original.metadata, null, 2);
    return tab === "raw" ? json : json.replace(/\uFFFD/g, " ");
  }, [tab, original]);
  if (active.status === "profile-review") return <ProfileReview />;
  const tabs = [
    { id: "extract", label: active.cleaned ? "Original" : "Extract", icon: ScanIcon },
    { id: "raw", label: "Raw data", icon: CodeBracketIcon },
    { id: "cleaned", label: "Cleaned", icon: CheckCircleIcon },
  ] as const;
  const processing = active.status === "processing";
  return (
    <section className="flex min-w-0 flex-col" aria-label="Image metadata">
      <div
        className="flex items-center gap-4 border-b sm:gap-6"
        role="group"
        aria-label="Metadata view"
      >
        {tabs.map(({ id, label, icon: Icon }) =>
          id === "cleaned" && !active.cleaned ? null : (
            <button
              type="button"
              key={id}
              className="-mb-px flex items-center gap-1.5 border-b-2 border-transparent pt-1 pb-2 sm:pb-3 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:border-vermillion aria-pressed:text-foreground sm:text-sm lg:text-[15px] data-[clean=true]:ml-auto data-[clean=true]:text-success"
              aria-pressed={tab === id}
              data-clean={id === "cleaned"}
              onClick={() => setPanel(id)}
            >
              <Icon className="hidden size-[1.2em] min-[415px]:block" />
              {label}
            </button>
          ),
        )}
      </div>
      <div key={tab} className="flex flex-1 flex-col pt-2 sm:pt-5">
        {!original || (checking && !copy) ? (
          <p
            role="status"
            className="flex min-h-36 items-center justify-center gap-2 text-sm text-muted-foreground"
          >
            <ArrowPathIcon className="size-5 animate-spin" />
            Reading metadata…
          </p>
        ) : checking && copy ? (
          <CleanSummary original={original} copy={copy} />
        ) : original.status === "error" ? (
          <p
            role="alert"
            className="flex min-h-36 items-center gap-2 text-sm text-destructive"
          >
            <ExclamationCircleIcon className="size-6 shrink-0" />
            We couldn’t read this file. Try another PNG, JPEG or WebP.
          </p>
        ) : tab === "raw" ? (
          <RawData content={copyText || "{}"} />
        ) : (
          <Extract reading={original} />
        )}
      </div>
      <div className="sticky bottom-0 z-10 mt-auto flex flex-wrap items-center gap-2 bg-background/95 py-3 backdrop-blur-md sm:gap-3">
        {checking ? (
          <Button
            variant="outline"
            className="grow px-3 text-[13px] sm:text-sm"
            onClick={() => setPanel("extract")}
          >
            View original
          </Button>
        ) : (
          tab === "extract" &&
          !!copyText && (
            <CopyToClipboard
              key={tab}
              value={copyText}
              label="Copy all"
              className={buttonVariants({
                variant: "outline",
                className:
                  "grow flex-row-reverse px-3 text-[13px] text-foreground sm:text-sm",
              })}
            >
              Copy all
            </CopyToClipboard>
          )
        )}
        {active.cleaned ? (
          <Button
            className="grow px-3 text-[13px] sm:text-sm"
            onClick={() => saveCopy(active.cleaned)}
          >
            <ArrowDownTrayIcon />
            Download copy
          </Button>
        ) : (
          <Button
            className="grow px-3 text-[13px] sm:text-sm"
            disabled={isProcessing}
            onClick={() => clean([active])}
          >
            {processing ? <ArrowPathIcon className="animate-spin" /> : <EraserIcon />}
            {processing ? "Cleaning…" : active.status === "error" ? "Retry" : "Clean image"}
          </Button>
        )}
      </div>
    </section>
  );
}
