import { type Bytes, type Block, check, CleanError, join, matches } from "./blocks.ts";

const prefix = "Exif\0\0";

export function isExif(type: string, { kind, data }: Block) {
  if (type === "image/jpeg") return kind === "APP1" && matches(data, prefix);
  return kind === (type === "image/png" ? "eXIf" : "EXIF");
}

// Rebuild the primary directory with just the display controls. Never copy
// pointers into GPS, thumbnails, MakerNotes, or auxiliary image directories.
export function displayExif(data: Bytes, jpeg: boolean) {
  const prefixed = matches(data, prefix);
  const bytes = prefixed ? data.subarray(6) : data;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const little = matches(bytes, "II");
  check(little || matches(bytes, "MM"));
  check(view.getUint16(2, little) === 42);
  const start = view.getUint32(4, little);
  const count = view.getUint16(start, little);
  check(start >= 8 && start + 2 + count * 12 <= bytes.length);
  const controls = new Map<number, number>();
  for (let i = 0; i < count; i++) {
    const pos = start + 2 + i * 12;
    const tag = view.getUint16(pos, little);
    if (tag !== 0x0112 && !(jpeg && tag === 0x0213)) continue;
    const value = view.getUint16(pos + 8, little);
    if (
      controls.has(tag) ||
      view.getUint16(pos + 2, little) !== 3 ||
      view.getUint32(pos + 4, little) !== 1 ||
      value < 1 ||
      value > (tag === 0x0112 ? 8 : 2)
    ) {
      throw new CleanError(
        "This image has ambiguous display settings. No copy was created.",
      );
    }
    controls.set(tag, value);
  }
  const orientation = controls.get(0x0112) ?? 1;
  const positioning = controls.get(0x0213) ?? 1;
  if (orientation === 1 && positioning === 1) return null;
  // JPEG EXIF requires YCbCr positioning. Its default is centered (1).
  const entries = [];
  if (orientation !== 1) entries.push([0x0112, orientation]);
  if (jpeg) entries.push([0x0213, positioning]);
  const tiff = new Uint8Array(14 + entries.length * 12);
  tiff.set([0x49, 0x49, 42, 0, 8, 0, 0, 0, entries.length, 0]);
  const out = new DataView(tiff.buffer);
  entries.forEach(([tag, value], i) => {
    const pos = 10 + i * 12;
    out.setUint16(pos, tag, true);
    out.setUint16(pos + 2, 3, true);
    out.setUint32(pos + 4, 1, true);
    out.setUint16(pos + 8, value, true);
  });
  return {
    data: prefixed ? join([new TextEncoder().encode(prefix), tiff]) : tiff,
    orientation,
  };
}
