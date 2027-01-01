"use client";

import { useLayoutEffect, useRef } from "react";
import { useWorkspace } from "@/context/workspace-context";
import { ToolStart, type ToolIntent } from "./ui/tool-start";
import ImageDetails from "./extract/image-details";
import ImageGrid from "./clean/image-grid";

export default function Workspace({ intent = "tools" }: { intent?: ToolIntent }) {
  const { images, selected } = useWorkspace();
  const main = useRef<HTMLElement>(null);
  const lastId = useRef<number | undefined>(undefined);
  const selectedId = selected?.id;

  useLayoutEffect(() => {
    const previousId = lastId.current;
    lastId.current = selectedId;
    if (previousId === selectedId) return;

    // Return to the inspected card even when it was several screens down.
    const card =
      !selectedId && previousId && document.getElementById(`inspect-${previousId}`);
    if (card) {
      card.scrollIntoView({ block: "center", behavior: "instant" });
      card.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
      main.current?.focus({ preventScroll: true });
    }
  }, [selectedId]);

  return (
    <main className="shell outline-none" ref={main} tabIndex={-1}>
      {!images.length ? (
        <ToolStart intent={intent} />
      ) : selected ? (
        <ImageDetails key={selected.id} item={selected} />
      ) : (
        <ImageGrid />
      )}
    </main>
  );
}
