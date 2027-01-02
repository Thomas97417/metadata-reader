import { useLayoutEffect, useRef, useState, type TouchEvent } from "react";
import {
  ArrowsPointingOutIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExclamationCircleIcon,
  PlusIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useWorkspace } from "@/context/workspace-context";
import { fileSize, cn } from "@/lib/utils";
import { Button } from "../ui/buttons/button";
import { LocalImage } from "../ui/local-image";
import { ImageOptions } from "./workspace-toolbar";

type PreviewProps = { onAdd: () => void; step: (delta: number) => void };

function Filmstrip({ onAdd, step }: PreviewProps) {
  const { images, active, isProcessing, inspect } = useWorkspace();
  const strip = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const list = strip.current!;
    const current = list.querySelector<HTMLButtonElement>('[aria-pressed="true"]')!;
    const bounds = list.getBoundingClientRect();
    const rect = current.getBoundingClientRect();
    if (rect.left < bounds.left + 4 || rect.right > bounds.right - 4) {
      list.scrollLeft += rect.left - bounds.left - (bounds.width - rect.width) / 2;
    }
  }, [active.id]);

  return (
    <div className="flex items-center justify-between gap-2 sm:gap-4">
      <div className="flex min-w-0 items-center gap-1">
        <div
          ref={strip}
          className="flex min-w-0 items-center gap-2.5 overflow-x-auto p-1.5 [scrollbar-width:thin]"
          role="group"
          aria-label="Image thumbnails"
        >
          {images.map((item) => (
            <button
              type="button"
              className="relative aspect-[1.38] w-13 shrink-0 rounded-lg bg-muted ring-1 ring-foreground/10 ring-offset-background transition-shadow hover:ring-foreground/40 aria-pressed:ring-2 aria-pressed:ring-vermillion aria-pressed:ring-offset-2 sm:w-16 lg:w-[4.75rem]"
              key={item.id}
              title={item.file.name}
              aria-label={"Inspect " + item.file.name}
              aria-description={
                item.status === "profile-review" ? "Color profile needs review" : undefined
              }
              aria-pressed={active.id === item.id}
              onClick={() => inspect(item)}
            >
              <LocalImage
                file={item.file}
                lazy
                className="size-full rounded-[inherit] object-cover object-[78%_center]"
              />
              {item.cleaned && (
                <span className="absolute -right-1 -bottom-1 grid size-4.5 place-items-center rounded-full border-2 border-background bg-success text-background">
                  <CheckIcon strokeWidth={3} className="size-3" />
                  <span className="sr-only">Cleaned</span>
                </span>
              )}
              {item.status === "error" && (
                <ExclamationCircleIcon className="absolute -right-1 -bottom-1 size-5 rounded-full bg-background text-destructive" />
              )}
              {item.status === "profile-review" && (
                <ExclamationCircleIcon className="absolute -right-1 -bottom-1 size-5 rounded-full bg-background text-primary" />
              )}
            </button>
          ))}
        </div>
        <button
          aria-label="Add more images"
          title="Add images"
          className="grid aspect-[1.38] w-12 shrink-0 place-items-center rounded-lg border border-dashed border-foreground/35 text-muted-foreground hover:border-primary hover:text-primary sm:w-16 lg:w-[4.75rem]"
          onClick={onAdd}
          disabled={isProcessing}
        >
          <PlusIcon className="size-5" />
        </button>
      </div>
      {images.length === 1 ? (
        <ImageOptions onAdd={onAdd} />
      ) : (
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Button
            size="icon"
            variant="outline"
            aria-label="Previous image"
            className="size-8 sm:size-9"
            onClick={() => step(-1)}
          >
            <ChevronLeftIcon />
          </Button>
          <span
            className="min-w-[2.4em] text-center text-xs tabular-nums sm:text-sm"
            aria-live="polite"
          >
            {images.indexOf(active) + 1} / {images.length}
          </span>
          <Button
            size="icon"
            variant="outline"
            aria-label="Next image"
            className="size-8 sm:size-9"
            onClick={() => step(1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
      )}
    </div>
  );
}

function Artwork({
  file,
  generator,
  name,
}: {
  file: File;
  generator?: string;
  name: string;
}) {
  const [dimensions, setDimensions] = useState("");
  return (
    <>
      <LocalImage
        file={file}
        className={cn(
          "absolute inset-0 size-full",
          generator === "Example" ? "object-cover object-[82%_center]" : "object-contain",
        )}
        onLoad={({ currentTarget: img }) =>
          setDimensions(img.naturalWidth + " × " + img.naturalHeight + " px")
        }
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 to-transparent px-4 pt-12 pb-4 text-left text-white sm:px-5 sm:pb-5">
        <h1
          className="truncate text-base font-[550] tracking-tight sm:text-lg"
          title={name}
        >
          {name}
        </h1>
        <p className="mt-0.5 text-xs text-white/85 sm:text-[13px]">
          {dimensions && dimensions + " · "}
          {fileSize(file.size)}
          {generator && " · " + generator}
        </p>
      </div>
    </>
  );
}

export default function ImagePreview({
  onAdd,
  step,
  generator,
}: { generator?: string } & PreviewProps) {
  const { images, active, panel, isProcessing, removeFile } = useWorkspace();
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<React.Touch | null>(null);
  const copy = panel === "cleaned" && active.cleaned;
  const file = copy || active.file;
  const name = file.name;
  const swipe = {
    onTouchStart(e: TouchEvent) {
      start.current = e.touches.length === 1 ? e.touches[0] : null;
    },
    onTouchEnd(e: TouchEvent) {
      if (!start.current) return;
      const dx = e.changedTouches[0].clientX - start.current.clientX;
      const dy = e.changedTouches[0].clientY - start.current.clientY;
      start.current = null;
      if (images.length > 1 && Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5))
        step(dx < 0 ? 1 : -1);
    },
  };

  return (
    <div className="flex min-w-0 flex-col gap-2 md:sticky md:top-5 md:self-start md:gap-3">
      <div
        {...swipe}
        className="relative isolate h-[clamp(11rem,52vw,22rem)] overflow-hidden rounded-2xl bg-[#232320] text-white md:h-[clamp(20rem,31vw,27rem)]"
      >
        <Artwork
          key={active.id + (copy ? "copy" : "original")}
          file={file}
          name={name}
          generator={copy && generator !== "Example" ? undefined : generator}
        />
        <button
          type="button"
          className="absolute inset-0 cursor-zoom-in focus-visible:-outline-offset-4"
          aria-label={"View full image " + name}
          onClick={() => {
            setZoom(true);
            dialog.current?.showModal();
          }}
        >
          <span className="absolute top-3 right-3 rounded-full border border-white/35 bg-black/50 p-2 backdrop-blur-md">
            <ArrowsPointingOutIcon className="size-4.5" />
          </span>
        </button>
        <button
          aria-label="Remove image"
          title="Remove image"
          className="absolute top-3 left-3 rounded-full border border-white/35 bg-black/50 p-2 backdrop-blur-md hover:bg-black/70"
          onClick={() => removeFile(active.id)}
          disabled={isProcessing}
        >
          <XMarkIcon className="size-4.5" />
        </button>
      </div>
      <Filmstrip onAdd={onAdd} step={step} />
      <dialog
        ref={dialog}
        onClose={() => setZoom(false)}
        className="fixed inset-0 m-auto w-fit max-w-[94vw] overflow-hidden rounded-2xl bg-card text-foreground shadow-2xl backdrop:bg-black/80 backdrop:backdrop-blur-sm"
        aria-label="Full image"
      >
        {zoom && (
          <>
            <div className="flex items-center justify-between gap-4 py-1 pr-1 pl-4 text-sm">
              <span className="truncate" title={name}>
                {name}
              </span>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Close preview"
                onClick={() => dialog.current?.close()}
              >
                <XMarkIcon />
              </Button>
            </div>
            <div {...swipe} className="bg-black/5">
              <LocalImage
                file={file}
                className="h-[min(70svh,64vw)] w-[min(90vw,132rem)] object-contain"
              />
            </div>
            {images.length > 1 && (
              <div className="px-3 py-2">
                <Filmstrip step={step} onAdd={onAdd} />
              </div>
            )}
          </>
        )}
      </dialog>
    </div>
  );
}
