import { useWorkspace } from "@/context/workspace-context";
import { useMetadata } from "@/hooks/use-metadata";
import ImagePreview from "../studio/image-preview";
import MetadataTabs from "./metadata-tabs";

export default function ImageDetails({
  onAdd,
  step,
}: {
  onAdd: () => void;
  step: (delta: number) => void;
}) {
  const { active } = useWorkspace();
  const original = useMetadata(active.file);
  return (
    <div className="grid min-w-0 gap-4 md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] md:gap-8 lg:gap-12">
      <ImagePreview onAdd={onAdd} step={step} generator={original?.generation?.generator} />
      <MetadataTabs key={active.id} original={original} />
    </div>
  );
}
