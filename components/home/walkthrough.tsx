"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import { ScanIcon, EraserIcon } from "@/components/ui/tool-icons";
import { useImageContext } from "@/context/image-context";
import { useCleanContext } from "@/context/clean-context";

const tools = {
  extract: {
    label: "Extract",
    icon: ScanIcon,
    steps: [
      "Choose the original image from your device.",
      "Read the embedded prompt, model, and generation settings, or explore the raw data.",
      "Copy the details you want to use in your next project.",
    ],
  },
  clean: {
    label: "Clean",
    icon: EraserIcon,
    steps: [
      "Choose one image or drop in a whole batch.",
      "Remove location data, camera details, and AI prompts in your browser.",
      "Save individual copies or download a ZIP. Your originals stay untouched.",
    ],
  },
};

export default function Walkthrough() {
  const [tool, setTool] = useState<keyof typeof tools>("extract");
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
          {(Object.keys(tools) as (keyof typeof tools)[]).map((id) => {
            const { icon: Icon, label } = tools[id];
            return (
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
            );
          })}
        </div>
        <ol className="max-w-[27rem] space-y-5" aria-live="polite">
          {tools[tool].steps.map((step, index) => (
            <li className="flex gap-5 leading-relaxed text-muted-foreground" key={step}>
              <span
                className="mt-1 font-mono text-sm font-medium text-primary"
                aria-hidden="true"
              >
                0{index + 1}
              </span>{" "}
              {step}
            </li>
          ))}
        </ol>
      </div>
      <ImageDropzone key={tool} multiple={tool === "clean"} onFiles={handleFiles} />
    </section>
  );
}
