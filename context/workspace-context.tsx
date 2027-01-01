"use client";

import { createContext, type ReactNode, useContext, useRef, useState } from "react";
import { cleanedName, download, downloadArchive } from "@/lib/download";

export type WorkspaceImage = { id: number; file: File } & (
  | { status: "queued" | "processing" | "error"; cleaned?: never }
  | { status: "done"; cleaned: File }
);

type Panel = "extract" | "raw" | "cleaned";

function useWorkspaceState() {
  const nextId = useRef(1);
  const [images, setImages] = useState<WorkspaceImage[]>([]);
  const [activeId, setActiveId] = useState<number>();
  const [checked, setChecked] = useState(new Set<number>());
  const [view, setView] = useState<"studio" | "table">("studio");
  const [panel, setPanel] = useState<Panel>("extract");
  const [suffix, setSuffix] = useState("_clean");
  const [job, setJob] = useState<"clean" | "zip" | null>(null);
  const [archiveError, setArchiveError] = useState("");
  const busy = useRef(false);

  const active = images.find((item) => item.id === activeId) ?? images[0];
  const batch = view === "studio" ? images : images.filter((item) => checked.has(item.id));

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
    setChecked(new Set(items.map((item) => item.id)));
    setPanel("extract");
    setView("studio");
    setArchiveError("");
  }

  function addFiles(files: File[]) {
    if (!files.length) return;
    const added = files.map(createImage);
    setImages((current) => [...current, ...added]);
    // Keep an explicit subset intact when more files arrive.
    setChecked((current) =>
      current.size === images.length
        ? new Set([...current, ...added.map((item) => item.id)])
        : current,
    );
    if (!busy.current) inspect(added[0]);
  }

  function toggleChecked(id: number) {
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function removeFile(id: number) {
    if (busy.current) return;
    const remaining = images.filter((item) => item.id !== id);
    if (!remaining.length) return openFiles([]);
    if (active.id === id)
      inspect(remaining[images.indexOf(active)] ?? remaining[remaining.length - 1]);
    setImages(remaining);
    setChecked((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
    setArchiveError("");
  }

  function updateImage(next: WorkspaceImage) {
    setImages((current) => current.map((item) => (item.id === next.id ? next : item)));
  }

  async function clean(items: WorkspaceImage[]) {
    if (busy.current || !items.length) return;
    busy.current = true;
    setJob("clean");
    setArchiveError("");
    if (!items.includes(active)) setActiveId(items[0].id);
    setPanel("cleaned");
    try {
      // Process one file at a time to bound memory use on large batches.
      for (const { id, file, cleaned } of items) {
        if (cleaned) continue;
        updateImage({ id, file, status: "processing" });
        try {
          const { cleanImage } = await import("@/lib/clean-image");
          const blob = await cleanImage(file);
          const copy = new File([blob], file.name, { type: blob.type });
          updateImage({ id, file, status: "done", cleaned: copy });
        } catch {
          updateImage({ id, file, status: "error" });
        }
      }
    } finally {
      busy.current = false;
      setJob(null);
    }
  }

  async function saveArchive() {
    if (busy.current || !batch.length || batch.some((item) => !item.cleaned)) return;
    busy.current = true;
    setJob("zip");
    setArchiveError("");
    try {
      await downloadArchive(batch, suffix);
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
    view,
    setView,
    panel,
    setPanel,
    batch,
    checked,
    toggleChecked,
    checkAll: (all: boolean) =>
      setChecked(new Set(all ? images.map((item) => item.id) : [])),
    openFiles,
    addFiles,
    removeFile,
    clearAll: () => openFiles([]),
    suffix,
    setSuffix,
    job,
    isProcessing: !!job,
    clean,
    archiveError,
    saveArchive,
    saveCopy: (file: File) => download(file, cleanedName(file.name, suffix)),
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
