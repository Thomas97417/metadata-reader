"use client";

import { PlusIcon } from "@heroicons/react/24/outline";
import { useFileUpload } from "@/hooks/use-file-upload";
import { useCleanContext } from "@/context/clean-context";
import { ToolStart } from "@/components/ui/tool-start";
import { cn } from "@/lib/utils";
import CleanImageCard from "./clean-image-card";
import CleanActionBar from "./clean-action-bar";

export default function CleanUploader() {
  const { cleanFiles, addFiles, isProcessing } = useCleanContext();
  const { dropProps, inputProps, openFileDialog, isDragging, error } = useFileUpload(
    addFiles,
    true,
  );

  if (!cleanFiles.length) {
    return <ToolStart tool="clean" onFiles={addFiles} />;
  }

  return (
    <div className="space-y-7 py-9 md:py-14">
      <div>
        <h1 className="display text-[clamp(2.2rem,4vw,3.8rem)]">
          Clean <em>metadata.</em>
        </h1>
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">
          Download clean copies while keeping your originals intact.
        </p>
      </div>
      <input {...inputProps} aria-label="Select more images" />
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <div
        {...dropProps}
        className={cn(
          "grid grid-cols-2 gap-3 rounded-2xl transition-shadow sm:grid-cols-3 sm:gap-5 lg:grid-cols-4",
          isDragging && "ring-2 ring-primary ring-offset-4 ring-offset-background",
        )}
      >
        {cleanFiles.map((item) => (
          <CleanImageCard key={item.id} item={item} />
        ))}
        <button
          type="button"
          className="group flex min-h-44 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-input bg-card/60 px-3 py-8 text-sm font-medium transition-colors hover:border-primary hover:bg-card disabled:opacity-50"
          disabled={isProcessing}
          onClick={openFileDialog}
        >
          <PlusIcon className="mb-1 size-10 rounded-full bg-muted p-2.5 transition-colors group-hover:text-primary" />
          Add images
          <span className="text-xs font-normal text-muted-foreground">
            {isDragging ? "Drop here" : "Drop or browse"}
          </span>
        </button>
      </div>
      <CleanActionBar />
    </div>
  );
}
