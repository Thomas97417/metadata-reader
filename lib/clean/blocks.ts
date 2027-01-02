import { webpChunks, webpImageChunks } from "../webp-chunks.ts";

export type Bytes = Uint8Array;
export type Block = { kind: string; raw: Bytes; data: Bytes; frame?: Block[] };

export class CleanError extends Error {}

export class ColorProfileError extends CleanError {}

export function check(valid: unknown): asserts valid {
  if (!valid)
    throw new CleanError("This image is incomplete or unsupported. No copy was created.");
}

export function matches(bytes: Bytes, text: string) {
  for (let i = 0; i < text.length; i++) if (bytes[i] !== text.charCodeAt(i)) return false;
  return true;
}

export function equal(a: Bytes, b: Bytes) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export function join(parts: Bytes[]) {
  const out = new Uint8Array(parts.reduce((size, part) => size + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function trailer(bytes: Bytes, offset: number): Block[] {
  const data = bytes.subarray(offset);
  return data.length ? [{ kind: "trailer", data, raw: data }] : [];
}

function jpeg(bytes: Bytes) {
  const view = new DataView(bytes.buffer);
  check(view.getUint16(0) === 0xffd8);
  const blocks: Block[] = [];
  let i = 2;
  let hasFrame = false;
  let hasScan = false;
  while (i < bytes.length) {
    const start = i;
    check(bytes[i++] === 0xff);
    while (bytes[i] === 0xff) i++;
    const marker = bytes[i++];
    if (marker === 0xd9) {
      check(hasScan);
      return blocks.concat(trailer(bytes, i));
    }
    const length = view.getUint16(i);
    const dataStart = i + 2;
    i += length;
    check(length >= 2 && i <= bytes.length);
    let kind = "codec";
    if (marker >= 0xe0 && marker <= 0xef) {
      kind = "APP" + (marker - 0xe0);
    } else if (marker === 0xfe) {
      kind = "COM";
    } else if (marker === 0xda) {
      check(hasFrame && length >= 6);
      // A progressive JPEG can carry metadata between scans. Stuffed FF bytes
      // and restart markers belong to the entropy stream, other markers don't.
      const scanStart = i;
      while (i < bytes.length) {
        if (bytes[i++] !== 0xff) continue;
        const prefix = i - 1;
        while (bytes[i] === 0xff) i++;
        const code = bytes[i];
        if (code !== 0 && !(code >= 0xd0 && code <= 0xd7)) {
          i = prefix;
          break;
        }
        i++;
      }
      check(i > scanStart);
      hasScan = true;
    } else if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc9, 0xca, 0xcb].includes(marker)) {
      check(length >= 11);
      hasFrame = true;
    } else {
      check([0xc4, 0xcc, 0xdb, 0xdc, 0xdd].includes(marker));
    }
    blocks.push({
      kind,
      raw: bytes.subarray(start, i),
      data: bytes.subarray(dataStart, i),
    });
  }
  throw new CleanError("Missing JPEG end marker. No copy was created.");
}

const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0);
  return n;
});

function crc32(bytes: Bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++)
    crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 255];
  return (crc ^ 0xffffffff) >>> 0;
}

export function pngChunk(kind: string, data: Bytes) {
  const bytes = new Uint8Array(data.length + 12);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, data.length);
  bytes.set(new TextEncoder().encode(kind), 4);
  bytes.set(data, 8);
  view.setUint32(bytes.length - 4, crc32(bytes.subarray(4, -4)));
  return bytes;
}

function png(bytes: Bytes) {
  check(matches(bytes, "\x89PNG\r\n\x1a\n"));
  const view = new DataView(bytes.buffer);
  const blocks: Block[] = [];
  let hasImage = false;
  for (let i = 8; i < bytes.length;) {
    const size = view.getUint32(i);
    const end = i + 12 + size;
    check(end <= bytes.length);
    const kind = String.fromCharCode(...bytes.subarray(i + 4, i + 8));
    check(/^[A-Za-z]{4}$/.test(kind));
    check(i === 8 ? kind === "IHDR" && size === 13 : kind !== "IHDR");
    check(/^[a-z]/.test(kind) || ["IHDR", "PLTE", "IDAT", "IEND"].includes(kind));
    check(crc32(bytes.subarray(i + 4, end - 4)) === view.getUint32(end - 4));
    if (kind === "IDAT" && size > 0) hasImage = true;
    blocks.push({
      kind,
      data: bytes.subarray(i + 8, end - 4),
      raw: bytes.subarray(i, end),
    });
    if (kind === "IEND") {
      check(size === 0 && hasImage);
      return blocks.concat(trailer(bytes, end));
    }
    i = end;
  }
  throw new CleanError("Missing PNG end marker. No copy was created.");
}

export function webpChunk(kind: string, data: Bytes) {
  const raw = new Uint8Array(8 + data.length + (data.length % 2));
  raw.set(new TextEncoder().encode(kind));
  new DataView(raw.buffer).setUint32(4, data.length, true);
  raw.set(data, 8);
  return raw;
}

function webp(bytes: Bytes) {
  function read(chunks: ReturnType<typeof webpImageChunks>, nested: boolean) {
    const blocks: Block[] = [];
    for (const {
      chunkId: kind,
      offset,
      chunkDataOffset: from,
      chunkSize: size,
      end,
    } of chunks) {
      const block: Block = {
        kind,
        raw: bytes.subarray(offset, end),
        data: bytes.subarray(from, from + size),
      };
      if (kind === "ANMF") {
        check(!nested && size >= 16);
        block.frame = read(webpImageChunks(bytes.buffer, from + 16, from + size), true);
      }
      if (kind === "VP8X") check(!nested && size === 10);
      if (kind === "ANIM") check(!nested && size === 6);
      if (kind === "VP8 " || kind === "VP8L") check(size > 0);
      blocks.push(block);
    }
    return blocks;
  }
  const blocks = read(webpChunks(bytes.buffer), false);
  return blocks.concat(trailer(bytes, new DataView(bytes.buffer).getUint32(4, true) + 8));
}

export function readBlocks(bytes: Bytes, type: string) {
  switch (type) {
    case "image/jpeg":
      return jpeg(bytes);
    case "image/png":
      return png(bytes);
    case "image/webp":
      return webp(bytes);
    default:
      throw new CleanError("Choose a PNG, JPEG or WebP image.");
  }
}
