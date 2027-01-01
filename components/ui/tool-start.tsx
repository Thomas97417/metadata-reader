import { LockClosedIcon } from "@heroicons/react/24/outline";
import { ImageDropzone } from "./image-dropzone";
import { type ReactNode } from "react";

type ToolStartProps = {
  tool: "extract" | "clean";
  onFiles: (files: File[]) => void;
  children?: ReactNode;
};

export function ToolStart({ tool, onFiles, children }: ToolStartProps) {
  const clean = tool === "clean";
  return (
    <div className="mx-auto flex min-h-[calc(100svh-13rem)] max-w-[48rem] flex-col justify-center py-12 text-center md:py-18">
      <h1 className="display">
        {clean ? "Clean" : "Extract"} <em>metadata.</em>
      </h1>
      <p className="mx-auto mt-4 mb-8 max-w-[34rem] leading-relaxed text-balance text-muted-foreground sm:mb-10 sm:text-lg">
        {clean
          ? "Remove location, camera details, and AI prompts before you share. Keep your original files intact."
          : "Find embedded prompts, models, generation settings, and EXIF data in your image."}
      </p>
      <ImageDropzone onFiles={onFiles} multiple={clean} dropAnywhere={!clean} />
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <LockClosedIcon strokeWidth={1.8} className="size-4" />
          Your images stay on your device
        </p>
        {children}
      </div>
    </div>
  );
}
