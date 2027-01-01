import { type ChangeEvent, useEffect, useEffectEvent, useRef, useState } from "react";

const formats = ["image/jpeg", "image/png", "image/webp"];

export function useFileUpload(
  onFiles: (files: File[]) => void,
  multiple = false,
  dropTarget: "element" | "page" = "element",
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [isDragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  function select(files: FileList | null) {
    if (!files?.length) return;
    if (!multiple && files.length > 1) {
      setError("Choose one image at a time to read its metadata.");
      return;
    }
    const selected = Array.from(files);
    if (selected.some((file) => !formats.includes(file.type))) {
      setError("Choose a PNG, JPEG or WebP image.");
      return;
    }
    setError("");
    onFiles(selected);
  }

  function resetDrag() {
    dragDepth.current = 0;
    setDragging(false);
  }

  function handleDrag(event: Pick<DragEvent, "type" | "dataTransfer" | "preventDefault">) {
    if (event.type === "dragleave") {
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (!dragDepth.current) setDragging(false);
      return;
    }

    const transfer = event.dataTransfer;
    if (!transfer?.types.includes("Files") && !transfer?.files.length) return;
    event.preventDefault();

    if (event.type === "drop") {
      resetDrag();
      select(transfer.files);
    } else if (event.type === "dragenter" || !dragDepth.current) {
      dragDepth.current++;
      setDragging(true);
    }
  }

  const onPageDrag = useEffectEvent(handleDrag);
  useEffect(() => {
    if (dropTarget !== "page") return;

    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    let idleTimer: number;

    function onDrag(event: DragEvent) {
      onPageDrag(event);
      // External drags can stop sending dragover without a final dragleave or dragend.
      window.clearTimeout(idleTimer);
      if (dragDepth.current) idleTimer = window.setTimeout(resetDrag, 1200);
    }

    for (const type of ["dragenter", "dragover", "dragleave", "drop"] as const) {
      window.addEventListener(type, onDrag, options);
    }
    window.addEventListener("dragend", resetDrag, options);
    window.addEventListener("blur", resetDrag, { signal: controller.signal });
    return () => {
      controller.abort();
      window.clearTimeout(idleTimer);
    };
  }, [dropTarget]);

  return {
    isDragging,
    error,
    openFileDialog: () => inputRef.current?.click(),
    inputProps: {
      ref: inputRef,
      type: "file",
      hidden: true,
      accept: formats.join(","),
      multiple,
      onChange(event: ChangeEvent<HTMLInputElement>) {
        select(event.currentTarget.files);
        event.currentTarget.value = "";
      },
    },
    // A page listener already covers the dropzone itself.
    dropProps:
      dropTarget === "page"
        ? {}
        : {
            onDragEnter: handleDrag,
            onDragOver: handleDrag,
            onDragLeave: handleDrag,
            onDrop: handleDrag,
          },
  };
}
