import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useWorkspace, type WorkspaceImage } from "@/context/workspace-context";
import { useMetadata } from "@/hooks/use-metadata";
import { fileSize, cn } from "@/lib/utils";
import { LocalImage } from "../ui/local-image";
import { Button } from "../ui/buttons/button";

const states = {
  queued: ["Original", "text-muted-foreground"],
  processing: ["Cleaning", "text-primary"],
  done: ["Cleaned", "text-success"],
  error: ["Failed", "text-destructive"],
};

const checkbox = "size-4 cursor-pointer rounded accent-primary disabled:cursor-default";

function ImageRow({ item }: { item: WorkspaceImage }) {
  const { active, inspect, checked, toggleChecked, removeFile, isProcessing } =
    useWorkspace();
  const current = active.id === item.id;
  const { id, file, status } = item;
  const ref = useRef<HTMLTableRowElement>(null);
  const [visible, setVisible] = useState(false);
  // Only inspect files near the visible rows, even when a large folder is dropped.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "80px" },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const reading = useMetadata(visible || current ? file : undefined);
  const fallback = reading ? "—" : "…";
  const model = reading?.generation?.model?.value ?? reading?.metadata?.Model;
  const seed = reading?.generation?.seed?.value;
  const [label, color] = states[status];

  return (
    <tr
      ref={ref}
      aria-current={current ? "true" : undefined}
      className="cursor-pointer hover:bg-muted/70 aria-current:bg-vermillion/7 aria-current:shadow-[inset_3px_0_var(--vermillion)]"
      onClick={() => inspect(item)}
    >
      <td className="text-center" onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          className={checkbox}
          aria-label={"Select " + file.name}
          checked={checked.has(id)}
          disabled={isProcessing}
          onChange={() => toggleChecked(id)}
        />
      </td>
      <td>
        <div className="relative flex w-full items-center gap-2 py-2 pr-2 text-left sm:gap-3 sm:py-2.5">
          <LocalImage
            file={file}
            lazy
            className="h-9 w-11 shrink-0 rounded-md bg-muted object-cover object-[78%_center] sm:h-12 sm:w-16 sm:rounded-lg"
          />
          <span className="min-w-0">
            <button
              type="button"
              className="block w-full truncate text-left font-medium tracking-tight after:absolute after:inset-0"
              title={file.name}
              aria-label={"Inspect " + file.name}
              aria-pressed={current}
            >
              {file.name}
            </button>
            <span className="block text-xs text-muted-foreground">
              {fileSize(file.size)}
            </span>
          </span>
        </div>
      </td>
      <td className="hidden truncate pr-3 sm:table-cell" title={String(model ?? "")}>
        {String(model ?? fallback)}
      </td>
      <td className="hidden truncate pr-3 font-mono text-xs sm:table-cell" title={seed}>
        {seed ?? fallback}
      </td>
      <td>
        <span
          className={cn(
            "flex items-center gap-1.5 text-xs font-medium sm:text-[13px]",
            color,
          )}
        >
          <span className="size-1.5 shrink-0 rounded-full bg-current" />
          {label}
        </span>
      </td>
      <td onClick={(e) => e.stopPropagation()}>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 text-muted-foreground hover:text-destructive"
          aria-label={"Remove " + file.name}
          disabled={isProcessing}
          onClick={() => removeFile(id)}
        >
          <XMarkIcon />
        </Button>
      </td>
    </tr>
  );
}

export default function ImageTable() {
  const { images, checked, checkAll, active, isProcessing } = useWorkspace();
  const container = useRef<HTMLDivElement>(null);
  const selectAll = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    selectAll.current!.indeterminate = checked.size > 0 && checked.size < images.length;
  }, [images.length, checked]);
  useLayoutEffect(() => {
    const list = container.current!;
    const row = list.querySelector<HTMLTableRowElement>('tr[aria-current="true"]');
    if (!row) return;
    const top = list.querySelector("thead")!.getBoundingClientRect().bottom;
    const bottom = list.getBoundingClientRect().bottom;
    const rect = row.getBoundingClientRect();
    if (rect.top < top) list.scrollTop += rect.top - top;
    else if (rect.bottom > bottom) list.scrollTop += rect.bottom - bottom;
  }, [active.id]);

  return (
    <div
      ref={container}
      className="mb-6 max-h-[clamp(11rem,35svh,23rem)] scroll-pt-10 overflow-auto rounded-xl border bg-card/60 sm:mb-8"
    >
      <table className="w-full table-fixed border-separate border-spacing-0 text-left text-[13px] [&_td]:border-b [&_td]:border-border [&_tbody_tr:last-child_td]:border-0 sm:text-sm">
        <caption className="sr-only">
          Choose images to clean or inspect one file at a time
        </caption>
        <thead className="sticky top-0 z-10 bg-muted text-xs text-muted-foreground [&_th]:h-10 [&_th]:font-medium">
          <tr>
            <th scope="col" className="w-9 text-center sm:w-12">
              <input
                type="checkbox"
                ref={selectAll}
                aria-label="Select all images"
                className={checkbox}
                checked={checked.size === images.length}
                onChange={(event) => checkAll(event.target.checked)}
                disabled={isProcessing}
              />
            </th>
            <th scope="col">Image</th>
            <th scope="col" className="hidden w-[22%] sm:table-cell">
              Model
            </th>
            <th scope="col" className="hidden w-[18%] sm:table-cell">
              Seed
            </th>
            <th scope="col" className="w-[4.7rem] sm:w-24 lg:w-36">
              Status
            </th>
            <th scope="col" className="w-9 sm:w-12">
              <span className="sr-only">Remove</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {images.map((item) => (
            <ImageRow key={item.id} item={item} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
