"use client";

import { createContext, type ReactNode, useContext, useRef, useState } from "react";
import { download, downloadArchive } from "@/lib/download";
import type { CleanReport } from "@/lib/clean-image";
import { CleanError, ColorProfileError } from "@/lib/clean/blocks";
import { checkCleanedMetadata } from "@/hooks/use-metadata";

type WorkspaceImage = { id: number; file: File } & (
  | { status: "queued" | "processing" | "profile-review"; cleaned?: never }
  | { status: "error"; message: string; cleaned?: never }
  | { status: "done"; cleaned: File; report: CleanReport }
);

type Panel = "extract" | "raw" | "cleaned";

function useWorkspaceState() {
  const nextId = useRef(1);
  const [images, setImages] = useState<WorkspaceImage[]>([]);
  const [activeId, setActiveId] = useState<number>();
  const [panel, setPanel] = useState<Panel>("extract");
  const [job, setJob] = useState<"clean" | "zip" | null>(null);
  const [archiveError, setArchiveError] = useState("");
  const busy = useRef(false);

  const active = images.find((item) => item.id === activeId) ?? images[0];

  function createImage(file: File): WorkspaceImage {
    return { id: nextId.current++, file, status: "queued" };
  }

  function inspect(item: WorkspaceImage) {
    setActiveId(item.id);
    if (!item.cleaned && panel === "cleaned") setPanel("extract");
  }

  function openFiles(files: File[]) {
    if (busy.current) return;
    const items = files.map(createImage);
    setImages(items);
    setActiveId(items[0]?.id);
    setPanel("extract");
    setArchiveError("");
  }

  function addFiles(files: File[]) {
    if (!files.length) return;
    const added = files.map(createImage);
    setImages((current) => [...current, ...added]);
    if (!busy.current) inspect(added[0]);
  }

  function removeFile(id: number) {
    if (busy.current) return;
    const remaining = images.filter((item) => item.id !== id);
    if (!remaining.length) return openFiles([]);
    if (active.id === id)
      inspect(remaining[images.indexOf(active)] ?? remaining[remaining.length - 1]);
    setImages(remaining);
    setArchiveError("");
  }

  function updateImage(next: WorkspaceImage) {
    setImages((current) => current.map((item) => (item.id === next.id ? next : item)));
  }

  function cancelProfileReview() {
    if (busy.current || active.status !== "profile-review") return;
    updateImage({ id: active.id, file: active.file, status: "queued" });
    setPanel("extract");
  }

  async function processImages(items: WorkspaceImage[], approvedProfileId?: number) {
    if (busy.current || !items.length) return;
    busy.current = true;
    setJob("clean");
    setArchiveError("");
    setPanel("cleaned");
    try {
      // Process one file at a time to bound memory use on large batches.
      for (const { id, file, status } of items) {
        // A batch retry must never grant permission for another file, even a namesake.
        const keepColorProfile = status === "profile-review" && id === approvedProfileId;
        if (status === "done" || (status === "profile-review" && !keepColorProfile))
          continue;
        updateImage({ id, file, status: "processing" });
        try {
          const { cleanImage } = await import("@/lib/clean-image");
          const result = await cleanImage(file, { keepColorProfile });
          if (!(await checkCleanedMetadata(result.cleaned))) {
            throw new CleanError("The metadata check failed. No copy was made available.");
          }
          updateImage({ id, file, status: "done", ...result });
        } catch (error) {
          if (error instanceof ColorProfileError) {
            updateImage({ id, file, status: "profile-review" });
            continue;
          }
          const message =
            error instanceof CleanError
              ? error.message
              : "We couldn’t verify this image. Your original is unchanged.";
          updateImage({ id, file, status: "error", message });
        }
      }
    } finally {
      busy.current = false;
      setJob(null);
    }
  }

  async function saveArchive() {
    if (busy.current || !images.length || images.some((item) => !item.cleaned)) return;
    busy.current = true;
    setJob("zip");
    setArchiveError("");
    try {
      await downloadArchive(images);
    } catch {
      setArchiveError(
        "Couldn’t create the archive. Try again or download individual copies.",
      );
    } finally {
      busy.current = false;
      setJob(null);
    }
  }

  return {
    images,
    active,
    inspect,
    panel,
    setPanel,
    openFiles,
    addFiles,
    removeFile,
    clearAll: () => openFiles([]),
    job,
    isProcessing: !!job,
    clean: (items: WorkspaceImage[]) => processImages(items),
    keepProfileAndClean: () => {
      if (active.status === "profile-review") return processImages([active], active.id);
    },
    cancelProfileReview,
    archiveError,
    saveArchive,
    saveCopy: (file: File) => download(file, file.name),
  };
}

const WorkspaceContext = createContext<ReturnType<typeof useWorkspaceState> | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const workspace = useWorkspaceState();
  return (
    <WorkspaceContext.Provider value={workspace}>{children}</WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("Missing WorkspaceProvider");
  return context;
}
