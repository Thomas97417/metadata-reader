import { type ChangeEvent, type DragEvent, useRef, useState } from "react";

const formats = ["image/jpeg", "image/png", "image/webp"];

export function useFileUpload(onFiles: (files: File[]) => void, multiple = false) {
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
    dropProps: {
      onDragEnter(event: DragEvent) {
        event.preventDefault();
        if (event.dataTransfer.types.includes("Files")) {
          dragDepth.current++;
          setDragging(true);
        }
      },
      onDragOver(event: DragEvent) {
        event.preventDefault();
      },
      onDragLeave(event: DragEvent) {
        event.preventDefault();
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (!dragDepth.current) setDragging(false);
      },
      onDrop(event: DragEvent) {
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        select(event.dataTransfer.files);
      },
    },
  };
}
