import { PlusIcon } from "@heroicons/react/24/outline";
import { useFileUpload } from "@/hooks/use-file-upload";
import { useWorkspace } from "@/context/workspace-context";
import { cn } from "@/lib/utils";
import CleanImageCard from "./clean-image-card";
import CleanActionBar from "./clean-action-bar";

export default function ImageGrid() {
  const { images, addFiles, isProcessing } = useWorkspace();
  const { inputProps, openFileDialog, isDragging, error } = useFileUpload(addFiles, "page");

  return (
    <div className="space-y-7 py-9 md:py-14">
      <header>
        <h1 className="display text-[clamp(2.2rem,4vw,3.8rem)]">
          Your <em>images.</em>
        </h1>
        <p className="mt-3 text-pretty text-muted-foreground">
          Select an image to inspect its metadata, or clean the whole batch.
        </p>
      </header>
      <input {...inputProps} aria-label="Select more images" />
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <div
        className={cn(
          "grid grid-cols-2 gap-3 rounded-2xl md:grid-cols-3 md:gap-5 xl:grid-cols-4",
          isDragging && "ring-2 ring-primary ring-offset-4 ring-offset-background",
        )}
      >
        {images.map((item) => (
          <CleanImageCard key={item.id} item={item} />
        ))}
        <button
          type="button"
          className="flex min-h-44 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-input bg-card/60 px-3 py-8 text-sm font-medium transition-colors hover:border-primary hover:bg-primary/5 disabled:opacity-50"
          disabled={isProcessing}
          onClick={openFileDialog}
        >
          <PlusIcon className="size-10 rounded-full bg-muted p-2.5 text-primary" />
          Add images
          <span className="text-xs font-normal text-muted-foreground">
            {isDragging ? "Drop to add" : "Drop or browse"}
          </span>
        </button>
      </div>
      <CleanActionBar />
    </div>
  );
}
