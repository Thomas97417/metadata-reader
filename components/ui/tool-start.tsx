import { ArrowUpRightIcon, LockClosedIcon } from "@heroicons/react/24/outline";
import { useExample } from "@/hooks/use-example";
import { useWorkspace } from "@/context/workspace-context";
import { examples } from "@/data/examples";
import { ImageDropzone } from "./image-dropzone";

const introductions = {
  tools: {
    title: "Image",
    accent: "tools.",
    description:
      "Open an image to inspect its metadata and save a clean copy. Select several to work with a batch.",
  },
  extract: {
    title: "Extract",
    accent: "metadata.",
    description:
      "Find AI prompts, generation settings, and EXIF data. Open any image to inspect it or save a clean copy.",
  },
  clean: {
    title: "Clean",
    accent: "metadata.",
    description:
      "Remove location data, camera details, and AI prompts. Save a clean copy or download a whole batch as a ZIP.",
  },
};

export type ToolIntent = keyof typeof introductions;

export function ToolStart({ intent }: { intent: ToolIntent }) {
  const { openFiles } = useWorkspace();
  const { inspectExample, error, loading } = useExample();
  const { title, accent, description } = introductions[intent];
  return (
    <div className="mx-auto flex min-h-[calc(100svh-13rem)] max-w-[48rem] flex-col justify-center py-12 text-center md:py-18">
      <h1 className="display">
        {title} <em>{accent}</em>
      </h1>
      <p className="mx-auto mt-4 mb-8 max-w-[34rem] leading-relaxed text-balance text-muted-foreground sm:mb-10 sm:text-lg">
        {description}
      </p>
      <ImageDropzone onFiles={openFiles} dropAnywhere />
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <LockClosedIcon className="size-4" strokeWidth={1.8} />
          Your images stay on your device
        </p>
        <button
          type="button"
          className="flex items-center gap-1 font-medium text-primary hover:underline"
          disabled={loading}
          onClick={() => inspectExample(examples[0])}
        >
          {loading ? "Opening…" : "Try an example"}{" "}
          <ArrowUpRightIcon className="size-4" strokeWidth={2} />
        </button>
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
