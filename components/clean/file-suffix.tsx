import { useState } from "react";
import { CheckIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import { useWorkspace } from "@/context/workspace-context";
import { cleanedName } from "@/lib/download";
import { Button } from "../ui/buttons/button";

export default function FileSuffix() {
  const { active, suffix, setSuffix, isProcessing } = useWorkspace();
  const [previous, setPrevious] = useState<string | null>(null);
  const fileName = cleanedName(active.file.name, suffix);
  if (previous === null)
    return (
      <div className="flex min-h-11 items-center justify-between gap-3">
        <span className="shrink-0">File name</span>
        <button
          type="button"
          className="flex min-h-9 min-w-0 items-center gap-2 text-muted-foreground hover:text-foreground"
          aria-label={"Edit file suffix for " + fileName}
          title={fileName}
          disabled={isProcessing}
          onClick={() => setPrevious(suffix)}
        >
          <span className="truncate">{fileName}</span>
          <PencilSquareIcon className="size-4 shrink-0" />
        </button>
      </div>
    );
  return (
    <form
      className="flex flex-wrap items-center justify-between gap-2 py-2"
      onSubmit={(event) => {
        event.preventDefault();
        setPrevious(null);
      }}
    >
      <label htmlFor="file-suffix">Suffix for all copies</label>
      <div className="flex items-center gap-1">
        <input
          id="file-suffix"
          name="suffix"
          autoFocus
          value={suffix}
          onChange={(event) => setSuffix(event.target.value.replace(/[\\/]/g, "_"))}
          disabled={isProcessing}
          maxLength={60}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setSuffix(previous);
              setPrevious(null);
            }
          }}
          className="h-9 w-28 rounded-lg border bg-background px-2.5 font-mono text-sm"
        />
        <Button
          type="submit"
          variant="outline"
          aria-label="Apply suffix"
          disabled={isProcessing}
          size="icon"
          className="size-9"
        >
          <CheckIcon />
        </Button>
      </div>
    </form>
  );
}
