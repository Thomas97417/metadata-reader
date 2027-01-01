import { useWorkspace } from "@/context/workspace-context";
import { useMetadata } from "@/hooks/use-metadata";
import { cn } from "@/lib/utils";
import ImagePreview from "../studio/image-preview";
import MetadataTabs from "./metadata-tabs";

export default function ImageDetails({
  onAdd,
  step,
}: {
  onAdd: () => void;
  step: (delta: number) => void;
}) {
  const { active, view } = useWorkspace();
  const original = useMetadata(active.file);
  const table = view === "table";
  return (
    <div
      className={cn(
        "grid min-w-0 gap-4 md:gap-8 lg:gap-12",
        table
          ? "md:grid-cols-[minmax(0,0.68fr)_minmax(0,1.35fr)]"
          : "md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]",
      )}
    >
      <ImagePreview onAdd={onAdd} step={step} generator={original?.generation?.generator} />
      <MetadataTabs key={active.id} original={original} />
    </div>
  );
}
