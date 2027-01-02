"use client";

import { useEffect, useEffectEvent } from "react";
import { useWorkspace } from "@/context/workspace-context";
import { useFileUpload } from "@/hooks/use-file-upload";
import { ToolStart, type ToolIntent } from "./ui/tool-start";
import ImageDetails from "./extract/image-details";
import WorkspaceToolbar from "./studio/workspace-toolbar";
import { ScanIcon } from "./ui/tool-icons";

function Editor() {
  const { images, active, inspect, addFiles, archiveError } = useWorkspace();
  const { inputProps, openFileDialog, isDragging, error } = useFileUpload(addFiles, "page");
  const index = images.indexOf(active);
  function step(delta: number) {
    inspect(images[(index + delta + images.length) % images.length]);
  }

  const navigate = useEffectEvent((event: KeyboardEvent) => {
    if (
      images.length < 2 ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    if (
      event.target instanceof Element &&
      event.target.closest(
        "input,textarea,select,[contenteditable=true],[role=menu],[data-slot=code-block]",
      )
    )
      return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  });
  useEffect(() => {
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, []);

  const failed = images.filter((item) => item.status === "error").length;
  return (
    <div className="mx-auto max-w-[76rem] py-4 md:py-9 lg:py-11">
      <input {...inputProps} aria-label="Add files" />
      {images.length > 1 && <WorkspaceToolbar onAdd={openFileDialog} />}
      {(error || archiveError || failed > 0) && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {error ||
            archiveError ||
            (active.status === "error" && active.message) ||
            (failed === 1
              ? "One image couldn’t be cleaned."
              : "Some images couldn’t be cleaned.") + " Retry or remove the failed files."}
        </p>
      )}
      <ImageDetails onAdd={openFileDialog} step={step} />
      {isDragging && (
        <div className="pointer-events-none fixed inset-4 z-50 grid place-content-center rounded-2xl border-2 border-dashed border-primary bg-background/90 text-xl font-medium backdrop-blur-md">
          <ScanIcon className="mx-auto mb-4 size-10 text-primary" />
          Drop to add images
        </div>
      )}
    </div>
  );
}

export default function Workspace({ intent = "tools" }: { intent?: ToolIntent }) {
  const { images } = useWorkspace();
  return (
    <main className="shell">
      {images.length ? <Editor /> : <ToolStart intent={intent} />}
    </main>
  );
}
