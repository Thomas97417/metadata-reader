import { useEffect, useRef } from "react";

export function LocalImage({ file, className }: { file: File; className: string }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    const image = ref.current!;
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Blob previews must stay on the device.
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} alt={file.name} draggable={false} className={className} />;
}
