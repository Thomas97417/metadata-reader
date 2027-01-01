"use client";

import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { type WorkspaceImage, useWorkspace } from "@/context/workspace-context";
import { LocalImage } from "@/components/ui/local-image";
import { ScanIcon } from "@/components/ui/tool-icons";
import { fileSize } from "@/lib/utils";
import { Button } from "@/components/ui/buttons/button";

const states = {
  queued: { icon: ClockIcon, label: "Ready", color: "text-muted-foreground" },
  processing: { icon: ArrowPathIcon, label: "Cleaning", color: "text-primary" },
  done: { icon: CheckCircleIcon, label: "Cleaned", color: "text-success" },
  error: { icon: ExclamationCircleIcon, label: "Failed", color: "text-destructive" },
};

export default function CleanImageCard({ item }: { item: WorkspaceImage }) {
  const { isProcessing, removeFile, cleanAndDownload, inspect } = useWorkspace();
  const { file, status } = item;
  const { icon: Icon, label, color } = states[status];

  return (
    <article className="panel min-w-0 overflow-hidden rounded-2xl">
      <div className="relative aspect-[4/3] bg-muted">
        <button
          id={`inspect-${item.id}`}
          type="button"
          className="group absolute inset-0 scroll-mb-44 overflow-hidden focus-visible:-outline-offset-4 sm:scroll-mb-28"
          aria-label={`Inspect ${file.name}`}
          onClick={() => inspect(item.id)}
        >
          <LocalImage
            file={file}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span className="absolute top-2 left-2 flex h-8 items-center gap-1.5 rounded-full bg-black/60 px-2.5 text-xs font-medium text-white backdrop-blur-md">
            <ScanIcon className="size-4" />{" "}
            <span className="hidden sm:inline">Inspect</span>
          </span>
        </button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => removeFile(item.id)}
          disabled={isProcessing}
          className="absolute top-2 right-2 size-8 border border-white/40 bg-black/55 text-white backdrop-blur-md hover:bg-black/80"
          aria-label={`Remove ${file.name}`}
        >
          <XMarkIcon />
        </Button>
        {status === "done" && (
          <Button
            size="sm"
            variant="ink"
            className="absolute right-2 bottom-2 h-8 gap-1.5 px-3 text-xs shadow-md"
            onClick={() => cleanAndDownload(item)}
            disabled={isProcessing}
            aria-label={`Save ${file.name}`}
          >
            <ArrowDownTrayIcon /> Save
          </Button>
        )}
      </div>
      <div className="space-y-1.5 p-3 sm:p-4">
        <p className="truncate text-sm font-medium tracking-tight" title={file.name}>
          {file.name}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] sm:text-xs">
          <span className={`flex items-center gap-1 ${color}`}>
            <Icon className={`size-3.5 ${status === "processing" ? "animate-spin" : ""}`} />
            {label}
          </span>
          <span className="text-muted-foreground">
            {fileSize(item.cleaned?.size ?? file.size)}
          </span>
        </div>
      </div>
    </article>
  );
}
