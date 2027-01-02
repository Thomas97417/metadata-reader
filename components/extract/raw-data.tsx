"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowsPointingInIcon,
  ArrowsPointingOutIcon,
  PaintBrushIcon,
} from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import styles from "./raw-data.module.css";
import { Button } from "../ui/buttons/button";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "../ui/code-block";

// A whole ComfyUI workflow can be a single escaped string. Give the
// browser smaller sections to lay out as they enter the scroll viewport.
function renderText(text: string) {
  if (text.length <= 32_768) return text;
  const sections = [];
  for (let start = 0; start < text.length;) {
    let end = Math.min(start + 8192, text.length);
    // Keep surrogate pairs together at section boundaries.
    const last = text.charCodeAt(end - 1);
    if (last >= 0xd800 && last <= 0xdbff && end < text.length) end++;
    const part = text.slice(start, end);
    sections.push(
      start === 0 || end === text.length ? (
        part
      ) : (
        <span
          key={start}
          className={styles.chunk}
          style={{ containIntrinsicInlineSize: "auto " + part.length + "ch" }}
        >
          {part}
        </span>
      ),
    );
    start = end;
  }
  return sections;
}

// Indented JSON.stringify emits at most one key and one value per line.
function highlightLine(line: string) {
  const key = line.includes('": ')
    ? line.match(/^\s*"(?:[^"\\]|\\.)*"(?=: )/)?.[0]
    : undefined;
  const comma = line.endsWith(",");
  const value = line.slice(key ? key.length + 2 : 0, comma ? -1 : undefined);
  const first = value.trimStart()[0];
  const color =
    first === '"'
      ? "text-[#146641] dark:text-[#94d6ac]"
      : first === "t" || first === "f" || first === "n"
        ? "text-[#8042a1] dark:text-[#d4a2ed]"
        : /[\d-]/.test(first)
          ? "text-[#255fa0] dark:text-[#94c3ff]"
          : undefined;

  return (
    <>
      {key && (
        <>
          <span className="text-primary">{key}</span>
          {": "}
        </>
      )}
      {color ? <span className={color}>{renderText(value)}</span> : value}
      {comma && ","}
    </>
  );
}

function WrapIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 5h18M3 11h14a4 4 0 0 1 0 8h-5m3-3-3 3 3 3M3 18h4" />
    </svg>
  );
}

export default function RawData({ content }: { content: string }) {
  const lines = useMemo(() => content.split("\n"), [content]);
  const large = content.length > 50_000 || lines.length > 750;
  const [highlight, setHighlight] = useState(!large);
  const [wrap, setWrap] = useState(!large);
  const [reservedHeight, setReservedHeight] = useState(0);
  const expanded = reservedHeight > 0;
  const panel = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLPreElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const position = useRef<{
    top: number;
    left: number;
    pageY: number;
    range: number;
  } | null>(null);
  const code = useMemo(
    () =>
      lines.map((line, i) => (
        <CodeBlockLine key={i}>
          {highlight ? highlightLine(line) : renderText(line)}
        </CodeBlockLine>
      )),
    [lines, highlight],
  );

  function resize(open: boolean) {
    const pre = viewport.current!;
    const range = pre.scrollHeight - pre.clientHeight;
    const previous = open ? null : position.current;
    // Measure before closing the dialog. If everything fits in full screen,
    // keep the previous position for the narrower inline viewer.
    position.current = {
      pageY: previous?.pageY ?? window.scrollY,
      top: range ? pre.scrollTop : (previous?.top ?? 0),
      range: wrap ? range || previous?.range || 0 : 0,
      left: pre.scrollWidth > pre.clientWidth ? pre.scrollLeft : (previous?.left ?? 0),
    };
    // Keep the surrounding page at its current scroll position on narrow screens.
    setReservedHeight(open ? panel.current!.getBoundingClientRect().height : 0);
  }

  useLayoutEffect(() => {
    if (!position.current) return;
    if (expanded) dialog.current?.showModal();
    else dialog.current?.close();
    expandButton.current?.focus({ preventScroll: true });
    const pre = viewport.current!;
    const { top, left, range } = position.current;
    // Wrapped lines reflow when the viewport changes width.
    pre.scrollTo({
      top: range ? (top / range) * (pre.scrollHeight - pre.clientHeight) : top,
      left,
    });
    // WebKit can scroll to the body when the native dialog restores focus.
    if (!expanded) window.scrollTo({ top: position.current.pageY, behavior: "instant" });
  }, [expanded]);

  const ExpandIcon = expanded ? ArrowsPointingInIcon : ArrowsPointingOutIcon;
  const expandLabel = expanded ? "Exit full screen" : "Full screen";
  const actionClass =
    "size-8 [&>svg]:size-4 hover:text-foreground aria-pressed:bg-primary/10 aria-pressed:text-primary focus-visible:-outline-offset-1";
  const viewer = (
    <CodeBlock
      ref={panel}
      className={cn(
        "@container rounded-xl border-border bg-card dark:bg-card",
        expanded
          ? "h-full rounded-none border-0"
          : "max-h-[clamp(17rem,calc(31vw-3rem),24rem)]",
      )}
    >
      <CodeBlockHeader className="border-b bg-muted/50 px-3 py-1.5">
        <CodeBlockTitle className="flex items-center gap-2 font-mono text-xs font-medium tracking-wide">
          <span
            aria-hidden="true"
            className="text-sm font-semibold tracking-tight text-primary"
          >
            {"{}"}
          </span>
          JSON
        </CodeBlockTitle>
        <CodeBlockActions>
          {large && (
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                actionClass,
                "@[19rem]:w-auto @[19rem]:gap-1.5 @[19rem]:px-2.5 text-xs",
              )}
              aria-pressed={highlight}
              aria-label="Highlight JSON"
              title="Highlight JSON"
              onClick={() => setHighlight((value) => !value)}
            >
              <PaintBrushIcon />
              <span className="hidden @[19rem]:inline">Highlight</span>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className={actionClass}
            aria-pressed={wrap}
            aria-label="Wrap lines"
            title="Wrap lines"
            onClick={() => setWrap((value) => !value)}
          >
            <WrapIcon />
          </Button>
          <CodeBlockCopyButton value={content} label="Copy JSON" className={actionClass} />
          <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />
          <Button
            ref={expandButton}
            variant="ghost"
            size="icon"
            className={actionClass}
            aria-label={expandLabel}
            title={expandLabel}
            onClick={() => resize(!expanded)}
          >
            <ExpandIcon />
          </Button>
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent
        ref={viewport}
        lineNumbers
        wrap={wrap}
        role="region"
        aria-label="JSON metadata"
        onKeyDown={(event) => {
          if (wrap || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
            return;
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          event.currentTarget.scrollBy({ left: event.key === "ArrowRight" ? 48 : -48 });
        }}
        className={cn(
          "ph-no-capture text-[13px] leading-[1.65] text-muted-foreground",
          expanded && "flex-1",
        )}
      >
        {code}
      </CodeBlockContent>
    </CodeBlock>
  );

  return (
    <>
      {expanded ? <div aria-hidden="true" style={{ height: reservedHeight }} /> : viewer}
      <dialog
        ref={dialog}
        data-raw-data=""
        onCancel={(event) => {
          event.preventDefault();
          resize(false);
        }}
        aria-label="Raw data"
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-card text-foreground"
      >
        {expanded && viewer}
      </dialog>
    </>
  );
}
