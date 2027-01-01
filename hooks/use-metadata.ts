import { useEffect, useState } from "react";
import type { Metadata } from "@/lib/types";
import { generationInfo, type Generation } from "@/lib/generation";

export type Reading = {
  status: "ready" | "error";
  metadata: Metadata | null;
  generation: Generation | null;
};

async function readMetadata(file: File): Promise<Reading> {
  try {
    const { isWebpFile, parseWebpMetadata } = await import("@/lib/webp-parser");
    const metadata = isWebpFile(file)
      ? await parseWebpMetadata(file)
      : await (await import("exifr")).parse(file, { xmp: true, iptc: true });
    return {
      status: "ready",
      metadata: metadata ?? null,
      generation: metadata ? generationInfo(metadata) : null,
    };
  } catch {
    return { status: "error", metadata: null, generation: null };
  }
}

// The inspector and the visible table rows can request the same file concurrently.
// File identity keeps duplicates independent and lets removed files be collected.
const readings = new WeakMap<File, Promise<Reading>>();

export function useMetadata(file?: File) {
  const [result, setResult] = useState<{ file: File; reading: Reading }>();
  useEffect(() => {
    if (!file) return;
    let active = true;
    const pending = readings.get(file) ?? readMetadata(file);
    readings.set(file, pending);
    pending.then((reading) => {
      if (active) setResult({ file, reading });
    });
    return () => {
      active = false;
    };
  }, [file]);
  return result && result.file === file ? result.reading : null;
}
