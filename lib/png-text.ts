import { readBlocks } from "./clean/blocks.ts";
import type { Metadata } from "./types";

// exifr reads PNG tEXt as UTF-8. Some generators do use UTF-8, but the
// format specifies Latin-1, where a non-breaking space is a single 0xA0.
export async function recoverPngText(file: File, metadata: Metadata): Promise<Metadata> {
  const suspect = (value: unknown) => typeof value === "string" && value.includes("\uFFFD");
  if (!Object.values(metadata).some(suspect)) return metadata;

  let blocks;
  try {
    blocks = readBlocks(new Uint8Array(await file.arrayBuffer()), "image/png");
  } catch {
    // Keep the original reading if the PNG structure cannot be verified.
    return metadata;
  }

  const fields = { ...metadata };
  const utf8 = new TextDecoder("utf-8");
  const strict = new TextDecoder("utf-8", { fatal: true });
  const latin1 = new TextDecoder("iso-8859-1");
  for (const { kind, data } of blocks) {
    if (kind !== "tEXt") continue;
    const end = data.indexOf(0);
    if (end < 1 || end > 79) continue;
    const key = utf8.decode(data.subarray(0, end));
    if (!Object.hasOwn(fields, key) || !suspect(fields[key])) continue;
    const bytes = data.subarray(end + 1);
    if (utf8.decode(bytes) !== fields[key]) continue;
    try {
      // A literal U+FFFD in valid UTF-8 is part of the original text.
      strict.decode(bytes);
    } catch {
      fields[key] = latin1.decode(bytes);
    }
  }
  return fields;
}
