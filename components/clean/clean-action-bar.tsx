"use client";

import { useState } from "react";
import { ArrowDownTrayIcon, ArrowPathIcon, TrashIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/buttons/button";
import { EraserIcon } from "@/components/ui/tool-icons";
import { useCleanContext } from "@/context/clean-context";

export default function CleanActionBar() {
  const { cleanFiles, isProcessing, suffix, setSuffix, clearAll, processAll, downloadAll } =
    useCleanContext();
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const done = cleanFiles.filter((file) => file.status === "done").length;
  const total = cleanFiles.length;
  const allDone = total === done;
  const failed = cleanFiles.some((file) => file.status === "error");
  const busy = isProcessing || downloading;

  async function saveAll() {
    setError("");
    setDownloading(true);
    try {
      await downloadAll();
    } catch {
      setError("Couldn’t create the archive. Save each image separately.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="panel sticky bottom-3 z-10 overflow-hidden bg-card/95 shadow-[0_6px_40px_#26201b10] backdrop-blur-lg md:bottom-5">
      <div className="h-1 bg-muted">
        <div
          className="h-full bg-success transition-[width]"
          style={{ width: `${(100 * done) / total}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3 p-3 text-sm sm:gap-5 sm:p-5">
        <p role="status" className="mr-auto font-medium">
          {done || isProcessing
            ? `${done} of ${total} cleaned`
            : `${total} image${total === 1 ? "" : "s"}`}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={clearAll}
          disabled={busy}
          className="px-2 text-muted-foreground hover:text-destructive sm:order-2"
        >
          <TrashIcon />
          Clear all
        </Button>
        <label className="flex w-full items-center gap-3 text-xs font-medium text-muted-foreground sm:order-1 sm:w-auto">
          File suffix
          <input
            id="suffix-input"
            className="h-10 min-w-0 flex-1 rounded-xl border bg-background px-3 font-mono text-sm text-foreground sm:w-27"
            value={suffix}
            disabled={busy}
            onChange={(event) => setSuffix(event.target.value)}
            placeholder="_clean"
          />
        </label>
        <Button
          type="button"
          onClick={allDone ? saveAll : processAll}
          disabled={busy}
          className="w-full sm:order-3 sm:w-auto"
        >
          {busy ? (
            <>
              <ArrowPathIcon className="animate-spin" />
              {downloading ? "Preparing…" : "Cleaning…"}
            </>
          ) : allDone ? (
            <>
              <ArrowDownTrayIcon />
              {total > 1 ? "Download ZIP" : "Download image"}
            </>
          ) : (
            <>
              <EraserIcon />
              {failed ? "Retry" : total > 1 ? "Clean all" : "Clean image"}
            </>
          )}
        </Button>
      </div>
      {(failed || error) && !busy && (
        <p role="alert" className="px-5 pb-4 text-sm text-destructive">
          {error || "Some files couldn’t be cleaned. Retry or remove the failed images."}
        </p>
      )}
    </div>
  );
}
