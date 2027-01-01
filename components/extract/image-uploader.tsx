"use client";

import { useRouter } from "next/navigation";
import { ArrowPathIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useImageContext } from "@/context/image-context";
import { useCleanContext } from "@/context/clean-context";
import { useFileUpload } from "@/hooks/use-file-upload";
import { Button } from "@/components/ui/buttons/button";
import { EraserIcon } from "@/components/ui/tool-icons";
import { cn, fileSize } from "@/lib/utils";

export default function ImageUploader({ label }: { label: string | null }) {
  const router = useRouter();
  const { image, openImage, clearImage } = useImageContext();
  const { cleanFiles, addFiles } = useCleanContext();
  const { inputProps, dropProps, openFileDialog, isDragging, error } = useFileUpload(
    ([file]) => openImage(file),
  );
  if (!image) return null;
  const { file, preview } = image;

  function cleanImage() {
    if (!cleanFiles.some((item) => item.file === file)) addFiles([file]);
    router.push("/clean");
  }

  return (
    <div
      className={cn("panel relative overflow-hidden", isDragging && "ring-2 ring-primary")}
      {...dropProps}
    >
      <input {...inputProps} aria-label="Replace image" />
      <button
        type="button"
        className="group relative block w-full bg-muted"
        onClick={openFileDialog}
        aria-label="Choose another image"
      >
        {/* Local blob URLs must stay in the browser. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={preview}
          alt={file.name}
          className="max-h-[min(48vh,34rem)] min-h-36 w-full object-contain"
        />
        <span
          className={cn(
            "absolute inset-0 flex items-center justify-center gap-2 bg-black/50 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100",
            isDragging && "opacity-100",
          )}
        >
          <ArrowPathIcon className="size-5" />
          {isDragging ? "Drop to replace" : "Change image"}
        </span>
      </button>
      <Button
        onClick={clearImage}
        variant="ghost"
        size="icon"
        aria-label="Remove image"
        className="absolute top-3 right-3 size-9 border border-white/30 bg-black/55 text-white backdrop-blur-md hover:bg-black/80"
      >
        <XMarkIcon />
      </Button>
      <div className="space-y-4 p-4 lg:p-5">
        <div>
          <p className="truncate font-medium tracking-tight" title={file.name}>
            {file.name}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {fileSize(file.size)}
            {label && (
              <span className="rounded-md bg-muted px-2 py-1 font-medium">{label}</span>
            )}
          </p>
        </div>
        <Button type="button" variant="outline" className="w-full" onClick={cleanImage}>
          <EraserIcon />
          Clean this image
        </Button>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
