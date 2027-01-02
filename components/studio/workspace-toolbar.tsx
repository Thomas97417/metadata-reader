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
  const { images, active, inspect, clean, job, saveArchive } = useWorkspace();
  const count = images.length;
  const done = images.filter((item) => item.cleaned).length;
  const ready = done === count;
  const review = images.filter((item) => item.status === "profile-review");
  const pending = images.filter(
    (item) => item.status === "queued" || item.status === "error",
  );
  const retry = pending.some((item) => item.status === "error");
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
    <header className="mb-4 flex flex-wrap items-center gap-1 sm:mb-5 sm:gap-3">
      <span
        role="status"
        className="mr-auto text-xs tabular-nums text-muted-foreground sm:text-sm"
      >
        {job === "clean" || done || review.length
          ? done + " of " + count + " cleaned"
          : count + " images"}
        {review.length > 0 &&
          active.status === "profile-review" &&
          " · " + review.length + " to review"}
      </span>
      {!job && review.length > 0 && active.status !== "profile-review" && (
        <Button
          size="sm"
          variant="outline"
          className="h-10 px-3 text-xs sm:text-sm text-primary"
          onClick={() => inspect(review[0])}
        >
          Review ({review.length})
        </Button>
      )}
      {(job || ready || pending.length > 0) && (
        <Button
          variant="outline"
          size="sm"
          className="h-10 gap-1.5 px-3 text-xs sm:px-4 sm:text-sm"
          onClick={() => (ready ? saveArchive() : clean(pending))}
          disabled={!!job}
        >
          <Icon className={job ? "animate-spin" : ""} />
          {label}
          {!job && " (" + (ready ? count : pending.length) + ")"}
        </Button>
      )}
      <ImageOptions onAdd={onAdd} />
    </header>
  );
}
