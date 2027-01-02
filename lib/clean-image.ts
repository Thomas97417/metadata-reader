import {
  type Block,
  type Bytes,
  check,
  CleanError,
  equal,
  join,
  matches,
  pngChunk,
  readBlocks,
  webpChunk,
} from "./clean/blocks.ts";
import { isExif, displayExif } from "./clean/exif.ts";
import { isProfile, cleanProfile } from "./clean/icc.ts";
import { verifyCopy } from "./clean/verify.ts";

export type CleanReport = {
  keptOriginalProfile: boolean;
  removed: string[];
  retained: string[];
};

const pngImage = new Set([
  "IHDR",
  "PLTE",
  "IDAT",
  "IEND",
  "tRNS",
  "acTL",
  "fcTL",
  "fdAT",
  "cHRM",
  "gAMA",
  "sRGB",
  "sBIT",
  "cICP",
  "mDCv",
  "cLLi",
  "bKGD",
  "pHYs",
]);

function stripJpeg(block: Block, removed: Set<string>) {
  const { kind, data, raw } = block;
  if (kind === "codec") return raw;
  if (kind === "APP0" && matches(data, "JFIF\0")) {
    check(data.length >= 14);
    if (data.length === 14 && !data[12] && !data[13]) return raw;
    removed.add("Embedded thumbnail");
    // Preserve JFIF color interpretation and density, discard the preview.
    return join([
      new Uint8Array([0xff, 0xe0, 0, 16]),
      data.subarray(0, 12),
      new Uint8Array(2),
    ]);
  }
  if (kind === "APP14" && matches(data, "Adobe")) {
    check(data.length === 12);
    return raw;
  }
  if (
    (kind === "APP2" &&
      (matches(data, "MPF\0") || matches(data, "urn:iso:std:iso:ts:21496"))) ||
    (kind === "APP11" && matches(data, "HDR_RI"))
  ) {
    throw new CleanError(
      "This JPEG may contain extra images or HDR data. No copy was created to protect its appearance.",
    );
  }
  if (kind === "APP1" && matches(data, "http://ns.adobe.com/")) removed.add("XMP");
  else if (kind === "APP13") removed.add("IPTC / Photoshop");
  else if (kind === "COM") removed.add("Comments");
  else removed.add("JPEG " + kind);
}

function stripPng({ kind, raw, data }: Block, removed: Set<string>) {
  if (pngImage.has(kind)) return raw;
  if (["tEXt", "zTXt", "iTXt"].includes(kind)) {
    removed.add(matches(data, "XML:com.adobe.xmp\0") ? "XMP" : "Embedded text");
  } else if (kind === "tIME") removed.add("Modification time");
  else removed.add("PNG " + kind);
}

function stripWebp(
  block: Block,
  removed: Set<string>,
  oriented: boolean,
): Bytes | undefined {
  const { kind, data, raw, frame } = block;
  if (kind === "VP8X") {
    const header = data.slice();
    header[0] = (header[0] & 0x32) | (oriented ? 8 : 0);
    header.fill(0, 1, 4);
    return webpChunk(kind, header);
  }
  if (frame) {
    const image = frame.filter((child) => ["ALPH", "VP8 ", "VP8L"].includes(child.kind));
    if (image.length !== frame.length) removed.add("Frame metadata");
    const parts = image.map((child) => paddedChunk(child));
    if (parts.length === frame.length && parts.every((part, i) => part === frame[i].raw))
      return raw;
    return webpChunk(kind, join([data.subarray(0, 16), ...parts]));
  }
  if (["VP8 ", "VP8L", "ALPH", "ANIM"].includes(kind)) {
    return paddedChunk(block);
  }
  removed.add(kind === "XMP " ? "XMP" : "Extra WebP chunks");
}

function paddedChunk({ kind, data, raw }: Block) {
  return data.length % 2 && raw[raw.length - 1] ? webpChunk(kind, data) : raw;
}

function wrap(type: string, kind: string, data: Bytes) {
  if (type === "image/png") return pngChunk(kind, data);
  if (type === "image/webp") return webpChunk(kind, data);
  return join([new Uint8Array([0xff, 0xe1, 0, data.length + 2]), data]);
}

export async function cleanImage(
  file: File,
  { keepColorProfile = false }: { keepColorProfile?: boolean } = {},
) {
  const { type } = file;
  const source = new Uint8Array(await file.arrayBuffer());
  const blocks = readBlocks(source, type);
  const removed = new Set<string>();
  const exif = blocks.filter((block) => isExif(type, block));
  const display = exif.length ? displayExif(exif[0].data, type === "image/jpeg") : null;
  // Extra EXIF segments may appear between JPEG scans. Keep a single set of
  // display controls only when all copies agree.
  for (const extra of exif.slice(1)) {
    const other = displayExif(extra.data, type === "image/jpeg");
    if (display || other) check(display && other && equal(display.data, other.data));
  }
  const profiles = blocks.filter((block) => isProfile(type, block));
  let profile: Bytes | undefined;
  if (profiles.length && !keepColorProfile) {
    const scrubbed = await cleanProfile(profiles);
    profile = type === "image/jpeg" ? scrubbed : wrap(type, profiles[0].kind, scrubbed);
    if (!equal(profile, join(profiles.map((part) => part.raw))))
      removed.add("Color profile identifiers");
  }

  const parts: Bytes[] = [];
  if (type === "image/png") parts.push(source.subarray(0, 8));
  if (type === "image/jpeg") parts.push(source.subarray(0, 2));
  if (type === "image/webp") parts.push(source.slice(0, 12));

  for (const block of blocks) {
    if (block.kind === "trailer") {
      removed.add("Trailing data");
    } else if (isExif(type, block)) {
      if (exif.length > 1 || !display || !equal(block.data, display.data))
        removed.add("EXIF details");
      if (display && block === exif[0]) parts.push(wrap(type, block.kind, display.data));
    } else if (isProfile(type, block)) {
      if (!profile) parts.push(block.raw);
      else if (profiles[0] === block) parts.push(profile);
    } else {
      const part =
        type === "image/jpeg"
          ? stripJpeg(block, removed)
          : type === "image/png"
            ? stripPng(block, removed)
            : stripWebp(block, removed, !!display);
      if (part) parts.push(part);
    }
  }

  if (type === "image/jpeg") parts.push(new Uint8Array([0xff, 0xd9]));
  if (type === "image/webp") {
    const length = parts.reduce((n, part) => n + part.length, 0);
    new DataView(parts[0].buffer).setUint32(4, length - 8, true);
  }

  const cleaned = new File(parts, file.name, { type });
  const retained = verifyCopy(
    blocks,
    new Uint8Array(await cleaned.arrayBuffer()),
    type,
    profile,
  );
  const report: CleanReport = {
    keptOriginalProfile: profiles.length > 0 && keepColorProfile,
    removed: [...removed],
    retained,
  };
  return { cleaned, report };
}
