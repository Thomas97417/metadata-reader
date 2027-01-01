import Link from "next/link";
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  EllipsisHorizontalIcon,
  PlusIcon,
  Square3Stack3DIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { useWorkspace } from "@/context/workspace-context";
import { Button } from "../ui/buttons/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "../ui/dropdown-menu";

export function ImageOptions({ onAdd }: { onAdd: () => void }) {
  const { clearAll, isProcessing } = useWorkspace();
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button size="icon" variant="ghost" aria-label="Image options">
          <EllipsisHorizontalIcon className="size-6!" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44 rounded-xl p-1.5">
        <DropdownMenuItem onSelect={onAdd} disabled={isProcessing}>
          <PlusIcon />
          Add images
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/faq">Read the FAQ</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="mailto:contact@metadata-reader.com?subject=Feedback%20-%20Metadata%20Reader">
            Send feedback
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={clearAll} disabled={isProcessing}>
          <TrashIcon />
          Clear all
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function WorkspaceToolbar({ onAdd }: { onAdd: () => void }) {
  const { images, clean, job, saveArchive } = useWorkspace();
  const count = images.length;
  const done = images.filter((item) => item.cleaned).length;
  const ready = done === count;
  const retry = images.some((item) => item.status === "error");
  const Icon = job ? ArrowPathIcon : ready ? ArrowDownTrayIcon : Square3Stack3DIcon;
  const label =
    job === "zip"
      ? "Preparing…"
      : job === "clean"
        ? "Cleaning…"
        : ready
          ? "Download ZIP"
          : retry
            ? "Retry"
            : "Clean all";
  return (
    <header className="mb-4 flex items-center justify-end gap-2 sm:mb-5">
      <span
        role="status"
        className="mr-auto text-xs tabular-nums text-muted-foreground sm:text-sm"
      >
        {job === "clean" || done ? done + " of " + count + " cleaned" : count + " images"}
      </span>
      <Button
        variant="outline"
        size="sm"
        className="h-10 gap-1.5 px-3 text-xs sm:px-4 sm:text-sm"
        onClick={() => (ready ? saveArchive() : clean(images))}
        disabled={!!job}
      >
        <Icon className={job ? "animate-spin" : ""} />
        {label}
        {!job && " (" + count + ")"}
      </Button>
      <ImageOptions onAdd={onAdd} />
    </header>
  );
}
