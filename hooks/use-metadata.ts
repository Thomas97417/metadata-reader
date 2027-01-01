import { useEffect, useState } from "react";
import type { Metadata } from "@/lib/types";

type Result = { file: File; metadata: Metadata | null; status: "ready" | "error" };

async function readMetadata(file: File) {
  const { isWebpFile, parseWebpMetadata } = await import("@/lib/webp-parser");
  if (isWebpFile(file)) return parseWebpMetadata(file);
  const { parse } = await import("exifr");
  return parse(file, { xmp: true, iptc: true });
}

export function useMetadata(file: File) {
  const [result, setResult] = useState<Result | null>(null);
  useEffect(() => {
    let active = true;
    readMetadata(file).then(
      (metadata) => {
        if (active) setResult({ file, metadata: metadata ?? null, status: "ready" });
      },
      () => {
        if (active) setResult({ file, metadata: null, status: "error" });
      },
    );
    return () => {
      active = false;
    };
  }, [file]);
  return result?.file === file ? result : null;
}
