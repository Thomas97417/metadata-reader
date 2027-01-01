"use client";

import { createContext, type ReactNode, useContext, useRef, useState } from "react";
import { cleanedName, download, downloadArchive } from "@/lib/download";

export type WorkspaceImage = {
  id: number;
  file: File;
} & (
  | { status: "queued" | "processing" | "error"; cleaned?: never }
  | { status: "done"; cleaned: File }
);

function useWorkspaceState() {
  const nextId = useRef(1);
  const [images, setImages] = useState<WorkspaceImage[]>([]);
  const [selectedId, inspect] = useState<number | null>(null);
  const [suffix, setSuffix] = useState("_clean");
  const [isProcessing, setProcessing] = useState(false);
  const busy = useRef(false);

  const selected =
    images.length === 1 ? images[0] : images.find((item) => item.id === selectedId);

  function createImage(file: File): WorkspaceImage {
    return { id: nextId.current++, file, status: "queued" };
  }

  function openFiles(files: File[]) {
    if (busy.current) return;
    setImages(files.map(createImage));
    inspect(null);
  }

  function addFiles(files: File[]) {
    const added = files.map(createImage);
    setImages((current) => [...current, ...added]);
    inspect(null);
  }

  function removeFile(id: number) {
    if (busy.current) return;
    setImages((current) => current.filter((item) => item.id !== id));
    inspect(null);
  }

  function updateImage(next: WorkspaceImage) {
    setImages((current) => current.map((item) => (item.id === next.id ? next : item)));
  }

  async function processImages(items: WorkspaceImage[], save: boolean) {
    if (busy.current) return;
    busy.current = true;
    setProcessing(true);
    try {
      // Keep at most one full-size decode in flight, even for large batches.
      for (const item of items) {
        const { id, file } = item;
        let copy = item.cleaned;
        if (!copy) {
          updateImage({ id, file, status: "processing" });
          try {
            const { cleanImage } = await import("@/lib/clean-image");
            const blob = await cleanImage(file);
            copy = new File([blob], file.name, { type: blob.type });
            updateImage({ id, file, status: "done", cleaned: copy });
          } catch {
            updateImage({ id, file, status: "error" });
            continue;
          }
        }
        if (save) download(copy, cleanedName(file.name, suffix));
      }
    } finally {
      busy.current = false;
      setProcessing(false);
    }
  }

  return {
    images,
    selected,
    inspect,
    openFiles,
    addFiles,
    removeFile,
    clearAll: () => openFiles([]),
    suffix,
    setSuffix,
    isProcessing,
    cleanAndDownload: (item: WorkspaceImage) => processImages([item], true),
    processAll: () =>
      processImages(
        images.filter((item) => !item.cleaned),
        false,
      ),
    downloadAll: () => downloadArchive(images, suffix),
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
