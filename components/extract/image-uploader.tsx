"use client";

import { ArrowDownTrayIcon, ArrowPathIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useWorkspace, type WorkspaceImage } from "@/context/workspace-context";
import { useFileUpload } from "@/hooks/use-file-upload";
import { Button } from "@/components/ui/buttons/button";
import { LocalImage } from "@/components/ui/local-image";
import { EraserIcon } from "@/components/ui/tool-icons";
import FileSuffix from "@/components/clean/file-suffix";
import { cleanedName } from "@/lib/download";
import { cn, fileSize } from "@/lib/utils";

type Props = {
  item: WorkspaceImage;
  source: File;
  label: string | null;
  onVersionChange: (original: boolean) => void;
};

export default function ImageUploader({ item, source, label, onVersionChange }: Props) {
  const {
    images,
    openFiles,
    addFiles,
    removeFile,
    cleanAndDownload,
    isProcessing,
    suffix,
  } = useWorkspace();
  const batch = images.length > 1;
  const { inputProps, openFileDialog, isDragging, error } = useFileUpload(
    batch ? addFiles : openFiles,
    "page",
  );
  const original = source === item.file;
  const name = original ? item.file.name : cleanedName(item.file.name, suffix);

  return (
    <div
      className={cn("panel relative overflow-hidden", isDragging && "ring-2 ring-primary")}
    >
      <input {...inputProps} aria-label={batch ? "Add to batch" : "Replace image"} />
      <button
        type="button"
        className="group relative block w-full bg-muted"
        onClick={openFileDialog}
        disabled={isProcessing}
        aria-label={batch ? "Add images to batch" : "Choose another image"}
      >
        <LocalImage
          file={source}
          className="max-h-[min(42vh,30rem)] min-h-36 w-full object-contain"
        />
        <span
          className={cn(
            "absolute inset-0 flex items-center justify-center gap-2 bg-black/50 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100",
            isDragging && "opacity-100",
          )}
        >
          <ArrowPathIcon className="size-5" />
          {batch ? "Add images" : isDragging ? "Drop to replace" : "Change image"}
        </span>
      </button>
      <Button
        type="button"
        onClick={() => removeFile(item.id)}
        disabled={isProcessing}
        variant="ghost"
        size="icon"
        aria-label="Remove image"
        className="absolute top-3 right-3 size-9 border border-white/30 bg-black/55 text-white backdrop-blur-md hover:bg-black/80"
      >
        <XMarkIcon />
      </Button>
      <div className="space-y-4 p-4 lg:p-5">
        {item.cleaned && (
          <div
            className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1"
            role="group"
            aria-label="Compare versions"
          >
            {["Original", "Cleaned copy"].map((version) => (
              <button
                key={version}
                type="button"
                aria-pressed={original === (version === "Original")}
                onClick={() => onVersionChange(version === "Original")}
                className="rounded-full px-1 py-2 text-[13px] font-medium text-muted-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
              >
                {version}
              </button>
            ))}
          </div>
        )}
        <div>
          <p className="truncate font-medium tracking-tight" title={name}>
            {name}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {fileSize(source.size)}
            {label && (
              <span className="rounded-md bg-muted px-2 py-1 font-medium">{label}</span>
            )}
          </p>
        </div>
        {!batch && <FileSuffix />}
        <Button
          type="button"
          className="w-full"
          disabled={isProcessing}
          onClick={() => {
            onVersionChange(false);
            void cleanAndDownload(item);
          }}
        >
          {item.status === "processing" ? (
            <>
              <ArrowPathIcon className="animate-spin" /> Cleaning…
            </>
          ) : item.cleaned ? (
            <>
              <ArrowDownTrayIcon /> Download copy
            </>
          ) : (
            <>
              <EraserIcon /> Clean &amp; Download
            </>
          )}
        </Button>
        {(error || item.status === "error") && (
          <p role="alert" className="text-sm text-destructive">
            {error || "Couldn’t clean this image. Try again or choose another file."}
          </p>
        )}
      </div>
    </div>
  );
}
