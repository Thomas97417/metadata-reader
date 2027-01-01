"use client";

import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { type CleanableFile, useCleanContext } from "@/context/clean-context";
import { fileSize } from "@/lib/utils";
import { Button } from "@/components/ui/buttons/button";

const states = {
  queued: { icon: ClockIcon, label: "Ready", color: "text-muted-foreground" },
  processing: { icon: ArrowPathIcon, label: "Cleaning", color: "text-primary" },
  done: { icon: CheckCircleIcon, label: "Cleaned", color: "text-success" },
  error: { icon: ExclamationCircleIcon, label: "Failed", color: "text-destructive" },
};

export default function CleanImageCard({ item }: { item: CleanableFile }) {
  const { isProcessing, removeFile, downloadFile } = useCleanContext();
  const { file, preview, status } = item;
  const { icon: Icon, label, color } = states[status];

  return (
    <article className="panel min-w-0 overflow-hidden rounded-2xl">
      <div className="relative aspect-[4/3] bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={preview}
          alt={file.name}
          className="absolute inset-0 size-full object-cover"
        />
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
            onClick={() => downloadFile(item)}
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
            {fileSize(item.cleanedBlob?.size ?? file.size)}
          </span>
        </div>
      </div>
    </article>
  );
}
