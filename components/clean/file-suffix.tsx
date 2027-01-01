import { useWorkspace } from "@/context/workspace-context";

export default function FileSuffix({ disabled = false }: { disabled?: boolean }) {
  const { suffix, setSuffix, isProcessing } = useWorkspace();
  return (
    <label className="flex w-full items-center justify-between gap-3 text-xs font-medium text-muted-foreground sm:w-auto">
      File suffix
      <input
        className="h-9 w-28 min-w-0 max-w-[60%] rounded-lg border bg-background px-2.5 font-mono text-sm text-foreground"
        value={suffix}
        disabled={disabled || isProcessing}
        onChange={(event) => setSuffix(event.target.value)}
        placeholder="_clean"
      />
    </label>
  );
}
