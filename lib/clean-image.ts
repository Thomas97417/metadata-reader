import { webpChunks } from "./webp-chunks";

export async function cleanImage(file: File): Promise<Blob> {
  if (file.type === "image/jpeg") {
    return stripJpegMetadata(file);
  }
  if (file.type === "image/png") {
    return stripPngMetadata(file);
  }
  return stripWebpMetadata(file);
}

async function stripJpegMetadata(file: File): Promise<Blob> {
  const view = new DataView(await file.arrayBuffer());
  if (view.getUint16(0) !== 0xffd8) throw new Error("Invalid JPEG file");

  // Remove APP1 (EXIF/XMP), APP13 (IPTC) and comments before the first image scan.
  // Keep the remaining segments and compressed image data byte-for-byte.
  const parts: Blob[] = [];
  let keepFrom = 0;
  let offset = 2;
  while (offset < file.size) {
    const start = offset;
    if (view.getUint8(offset++) !== 0xff) throw new Error("Invalid JPEG marker");
    while (view.getUint8(offset) === 0xff) offset++;
    const marker = view.getUint8(offset++);
    const length = view.getUint16(offset);
    if (length < 2 || offset + length > file.size) throw new Error("Invalid JPEG segment");
    if (marker === 0xda) {
      parts.push(file.slice(keepFrom));
      return new Blob(parts, { type: "image/jpeg" });
    }
    offset += length;
    if (marker === 0xe1 || marker === 0xed || marker === 0xfe) {
      parts.push(file.slice(keepFrom, start));
      keepFrom = offset;
    }
  }
  throw new Error("Missing JPEG image data");
}

const PNG_SIGNATURE = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

async function stripPngMetadata(file: File): Promise<Blob> {
  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);
  if (!PNG_SIGNATURE.every((byte, i) => view.getUint8(i) === byte)) {
    throw new Error("Invalid PNG file");
  }
  const chunks = [buffer.slice(0, 8)];
  let offset = 8;
  let hasImage = false;
  while (offset < buffer.byteLength) {
    const length = view.getUint32(offset);
    const end = offset + 12 + length;
    if (end > buffer.byteLength) throw new Error("Truncated PNG chunk");
    const type = String.fromCharCode(...new Uint8Array(buffer, offset + 4, 4));
    // Keep pixel data, transparency and animation frames.
    if (["IHDR", "PLTE", "IDAT", "IEND", "tRNS", "acTL", "fcTL", "fdAT"].includes(type)) {
      chunks.push(buffer.slice(offset, end));
    }
    if (type === "IDAT") hasImage = true;
    if (type === "IEND" && hasImage) return new Blob(chunks, { type: "image/png" });
    offset = end;
  }
  throw new Error("Incomplete PNG file");
}

async function stripWebpMetadata(file: File): Promise<Blob> {
  const buffer = await file.arrayBuffer();
  const header = buffer.slice(0, 12);
  const parts = [header];
  let length = header.byteLength;
  for (const { chunkId, offset, end } of webpChunks(buffer)) {
    if (!["VP8X", "ICCP", "ANIM", "ANMF", "ALPH", "VP8 ", "VP8L"].includes(chunkId))
      continue;
    const chunk = buffer.slice(offset, end);
    if (chunkId === "VP8X") {
      // Clear EXIF and XMP flags while preserving alpha, color and animation.
      new Uint8Array(chunk)[8] &= ~0x0c;
    }
    parts.push(chunk);
    length += chunk.byteLength;
  }
  new DataView(header).setUint32(4, length - 8, true);
  return new Blob(parts, { type: "image/webp" });
}
