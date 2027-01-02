import { useEffect, useState } from "react";
import type { Metadata } from "@/lib/types";
import { generationInfo, type Generation } from "@/lib/generation";
import { recoverPngText } from "@/lib/png-text";

export type Reading = {
  status: "ready" | "error";
  metadata: Metadata | null;
  generation: Generation | null;
};

async function readMetadata(file: File): Promise<Reading> {
  try {
    const { isWebpFile, parseWebpMetadata } = await import("@/lib/webp-parser");
    const parsed = isWebpFile(file)
      ? await parseWebpMetadata(file)
      : await (await import("exifr")).parse(file, { xmp: true, iptc: true });
    const metadata =
      file.type === "image/png" && parsed ? await recoverPngText(file, parsed) : parsed;
    return {
      status: "ready",
      metadata: metadata ?? null,
      generation: metadata ? generationInfo(metadata) : null,
    };
  } catch {
    return { status: "error", metadata: null, generation: null };
  }
}

// Reuse the reading when switching back to a previously inspected image.
// File identity keeps duplicates independent and lets removed files be collected.
const readings = new WeakMap<File, Promise<Reading>>();

function getReading(file: File) {
  const pending = readings.get(file) ?? readMetadata(file);
  readings.set(file, pending);
  return pending;
}

const imageProperties = new Set([
  "ImageWidth",
  "ImageHeight",
  "BitDepth",
  "ColorType",
  "Compression",
  "Filter",
  "Interlace",
  "Orientation",
  "ProfileName",
  "YCbCrPositioning",
]);

// Run the independent inspector even for batch files the user never opens.
export async function checkCleanedMetadata(file: File) {
  const reading = await getReading(file);
  return (
    reading.status === "ready" &&
    !reading.generation &&
    Object.keys(reading.metadata ?? {}).every((key) => imageProperties.has(key))
  );
}

export function useMetadata(file?: File) {
  const [result, setResult] = useState<{ file: File; reading: Reading }>();
  useEffect(() => {
    if (!file) return;
    let active = true;
    getReading(file).then((reading) => {
      if (active) setResult({ file, reading });
    });
    return () => {
      active = false;
    };
  }, [file]);
  return result && result.file === file ? result.reading : null;
}
