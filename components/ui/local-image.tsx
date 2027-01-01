import { useEffect, useRef, type ComponentProps } from "react";

export function LocalImage({
  file,
  className,
  lazy,
  onLoad,
}: {
  file: File;
  className: string;
  lazy?: boolean;
  onLoad?: ComponentProps<"img">["onLoad"];
}) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    const image = ref.current!;
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    // Blob previews must stay on the device.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      alt={file.name}
      draggable={false}
      className={className}
      loading={lazy ? "lazy" : "eager"}
      onLoad={onLoad}
    />
  );
}
