import Link from "next/link";
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  EllipsisHorizontalIcon,
  PlusIcon,
  RectangleGroupIcon,
  Square3Stack3DIcon,
  TableCellsIcon,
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

const views = [
  { id: "studio", label: "Studio", icon: RectangleGroupIcon },
  { id: "table", label: "Table", icon: TableCellsIcon },
] as const;

function BatchAction() {
  const { images, batch, view, clean, job, saveArchive } = useWorkspace();
  if (view === "studio" && images.length === 1) return null;
  const count = batch.length;
  const done = batch.filter((item) => item.cleaned).length;
  const ready = count > 0 && done === count;
  const retry = batch.some((item) => item.status === "error");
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
            : view === "table"
              ? "Clean selected"
              : "Clean all";
  return (
    <div className="flex items-center gap-4">
      <span
        role="status"
        className="hidden text-[13px] tabular-nums text-muted-foreground lg:block"
      >
        {job === "clean" || done
          ? done + " of " + count + " cleaned"
          : view === "table"
            ? count + " of " + images.length + " selected"
            : images.length + " images"}
      </span>
      <Button
        variant={view === "table" ? "default" : "outline"}
        size="sm"
        className="h-10 gap-1.5 px-3 text-xs sm:px-4 sm:text-sm"
        onClick={() => (ready ? saveArchive() : clean(batch))}
        disabled={!count || !!job}
      >
        <Icon className={job ? "animate-spin" : ""} />
        {label}
        {!job && " (" + count + ")"}
      </Button>
    </div>
  );
}

export default function WorkspaceToolbar({ onAdd }: { onAdd: () => void }) {
  const { view, setView, clearAll, isProcessing } = useWorkspace();
  return (
    <header className="mb-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-2 md:mb-7">
      <h1 className="display mr-auto text-[clamp(1.9rem,3vw,2.7rem)]">
        {view === "studio" ? "Image" : "Batch"} <em>tools.</em>
      </h1>
      <div className="order-last flex w-full flex-wrap items-center justify-between gap-2 min-[780px]:order-none min-[780px]:w-auto min-[780px]:gap-5 lg:gap-8">
        <div
          className="inline-flex items-center gap-0.5 rounded-full border bg-muted/75 p-0.5"
          role="group"
          aria-label="Workspace view"
        >
          {views.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              onClick={() => setView(id)}
              aria-pressed={id === view}
              className="flex h-[34px] items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm sm:px-4 sm:text-sm"
            >
              <Icon className="hidden size-4 min-[385px]:block" />
              {label}
            </button>
          ))}
        </div>
        <BatchAction />
      </div>
      <Button
        size="sm"
        variant="outline"
        className="gap-1 px-3 min-[861px]:hidden"
        onClick={onAdd}
        disabled={isProcessing}
      >
        <PlusIcon /> Add
      </Button>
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
          <DropdownMenuItem
            variant="destructive"
            onSelect={clearAll}
            disabled={isProcessing}
          >
            <TrashIcon />
            Clear all
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
