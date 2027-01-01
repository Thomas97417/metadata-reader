"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import { ScanIcon, EraserIcon } from "@/components/ui/tool-icons";
import { useImageContext } from "@/context/image-context";
import { useCleanContext } from "@/context/clean-context";

const tools = [
  { id: "extract", label: "Extract", icon: ScanIcon },
  { id: "clean", label: "Clean", icon: EraserIcon },
] as const;

const steps = [
  {
    extract: "Choose the original image from your device.",
    clean: "Choose one image or drop in a whole batch.",
  },
  {
    extract:
      "Read the embedded prompt, model, and generation settings, or explore the raw data.",
    clean: "Remove location data, camera details, and AI prompts in your browser.",
  },
  {
    extract: "Copy the details you want to use in your next project.",
    clean: "Save individual copies or download a ZIP. Your originals stay untouched.",
  },
];

export default function Walkthrough() {
  const [tool, setTool] = useState<(typeof tools)[number]["id"]>("extract");
  const { openImage } = useImageContext();
  const { addFiles } = useCleanContext();
  const router = useRouter();

  function handleFiles(files: File[]) {
    if (tool === "extract") openImage(files[0]);
    else addFiles(files);
    router.push(`/${tool}`);
  }

  return (
    <section
      className="shell grid items-center gap-12 py-16 md:grid-cols-[1fr_1.15fr] lg:gap-[8%] lg:py-28"
      aria-labelledby="how"
    >
      <div>
        <h2 id="how" className="display">
          How it <em>works.</em>
        </h2>
        <div
          className="my-8 inline-flex gap-1 rounded-full bg-muted p-1"
          role="group"
          aria-label="Select a tool"
        >
          {tools.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tool === id}
              onClick={() => setTool(id)}
              className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </div>
        <ol className="max-w-[27rem] space-y-5" aria-live="polite" aria-atomic="true">
          {steps.map((step, index) => (
            <li
              className="grid grid-cols-[auto_1fr] gap-x-5 leading-relaxed text-muted-foreground"
              key={index}
            >
              <span
                className="mt-1 font-mono text-sm font-medium text-primary"
                aria-hidden="true"
              >
                0{index + 1}
              </span>
              {/* Both versions size the same grid cell, even when their line breaks differ. */}
              {tools.map(({ id }) => (
                <span
                  key={id}
                  aria-hidden={id !== tool}
                  className="col-start-2 row-start-1 transition-none aria-[hidden=true]:invisible"
                >
                  {step[id]}
                </span>
              ))}
            </li>
          ))}
        </ol>
      </div>
      <ImageDropzone key={tool} multiple={tool === "clean"} onFiles={handleFiles} />
    </section>
  );
}
