"use client";

import Image from "next/image";
import { ArrowUpTrayIcon } from "@heroicons/react/24/outline";
import { examples } from "@/data/examples";
import { useFileUpload } from "@/hooks/use-file-upload";
import { cn } from "@/lib/utils";
import { buttonVariants } from "./buttons/button";

const formats = "PNG, JPEG or WebP";

type ImageDropzoneProps = {
  onFiles: (files: File[]) => void;
  multiple?: boolean;
  dropAnywhere?: boolean;
};

export function ImageDropzone({
  onFiles,
  multiple = false,
  dropAnywhere = false,
}: ImageDropzoneProps) {
  const { isDragging, openFileDialog, inputProps, dropProps, error } = useFileUpload(
    onFiles,
    multiple,
    dropAnywhere ? "page" : "element",
  );
  const dropLabel = dropAnywhere
    ? "Drop an image anywhere"
    : multiple
      ? "Drop your images here"
      : "Drop your image here";

  return (
    <div className="w-full">
      <input {...inputProps} aria-label={multiple ? "Choose images" : "Choose image"} />
      <button
        type="button"
        onClick={openFileDialog}
        {...dropProps}
        className={cn(
          "group relative flex min-h-80 w-full flex-col items-center justify-center rounded-[1.4rem] border border-dashed border-foreground/35 bg-card px-4 py-12 transition-colors hover:border-primary sm:min-h-96",
          isDragging && "border-primary bg-primary/5",
        )}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(currentColor_0.8px,transparent_1px)] bg-size-[16px_16px] text-foreground/12 mask-[radial-gradient(ellipse_at_center,transparent_15%,black)]"
        />
        <span
          className="pointer-events-none relative mb-7 block h-24 w-44"
          aria-hidden="true"
        >
          {[examples[2], examples[1], examples[0]].map((item, index) => (
            <span
              key={item.id}
              className={cn(
                "absolute top-2 block h-21 w-24 overflow-hidden rounded-xl border-[3px] border-white shadow-[0_3px_15px_#0002] transition-transform duration-300",
                index === 0 &&
                  "left-0 -rotate-15 group-hover:-translate-x-2 group-hover:-rotate-20",
                index === 1 &&
                  "right-0 rotate-15 group-hover:translate-x-2 group-hover:rotate-20",
                index === 2 &&
                  "left-1/2 -translate-x-1/2 -translate-y-2 group-hover:-translate-y-4",
              )}
            >
              <Image
                src={`/artwork/${item.id}.webp`}
                alt=""
                fill
                unoptimized
                className="object-cover object-right"
              />
            </span>
          ))}
        </span>
        <span className="relative text-xl font-[550] tracking-tight sm:text-2xl">
          {isDragging ? "Release to open" : dropLabel}
        </span>
        <span className="relative mt-2 grid place-items-center text-sm text-muted-foreground">
          <span
            aria-hidden={!multiple}
            className="col-start-1 row-start-1 aria-[hidden=true]:invisible"
          >
            {formats} · Multiple files supported
          </span>
          {!multiple && <span className="col-start-1 row-start-1">{formats}</span>}
        </span>
        <span className={cn(buttonVariants(), "relative mt-6")}>
          <ArrowUpTrayIcon strokeWidth={1.9} />
          Browse files
        </span>
      </button>
      {error && (
        <p className="mt-3 text-center text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
