import {
  type Bytes,
  type Block,
  check,
  ColorProfileError,
  join,
  matches,
} from "./blocks.ts";

const encoder = new TextEncoder();
const profileLimit = 16 * 1024 * 1024;

export function isProfile(type: string, { kind, data }: Block) {
  if (type === "image/webp") return kind === "ICCP";
  if (type === "image/png") return kind === "iCCP";
  return kind === "APP2" && matches(data, "ICC_PROFILE\0");
}

async function transform(data: Bytes, stream: CompressionStream | DecompressionStream) {
  const reader = new Blob([data]).stream().pipeThrough(stream).getReader();
  const parts: Bytes[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) return join(parts);
    size += value.length;
    if (size > profileLimit) {
      await reader.cancel();
      throw new Error("Color profile too large");
    }
    parts.push(value);
  }
}

// ICC v2 and v4 require description and copyright entries. Use neutral
// values in their native encodings, with no free text from the source.
function label(v4: boolean, description: boolean): Bytes {
  if (v4) {
    const result = new Uint8Array(30);
    result.set(encoder.encode("mluc"));
    const view = new DataView(result.buffer);
    view.setUint32(8, 1);
    view.setUint32(12, 12);
    result.set(encoder.encode("enUS"), 16);
    view.setUint32(20, 2);
    view.setUint32(24, 28);
    result[29] = 32;
    return result;
  }
  if (!description) return encoder.encode("text\0\0\0\0 \0");
  const result = new Uint8Array(92);
  result.set(encoder.encode("desc"));
  result[11] = 2;
  result[12] = 32;
  return result;
}

// Keep color transforms, white/black points, tone curves and rendering controls.
// Decline unfamiliar tags instead of guessing how a vendor's profile renders.
const colorTags = new Set([
  "rXYZ",
  "gXYZ",
  "bXYZ",
  "rTRC",
  "gTRC",
  "bTRC",
  "kTRC",
  "chad",
  "wtpt",
  "bkpt",
  "chrm",
  "cicp",
  "lumi",
  "view",
  "meas",
  "gamt",
  "rig0",
  "rig2",
  "arts",
  "vcgt",
  "A2B0",
  "A2B1",
  "A2B2",
  "B2A0",
  "B2A1",
  "B2A2",
  "pre0",
  "pre1",
  "pre2",
  "D2B0",
  "D2B1",
  "D2B2",
  "D2B3",
  "B2D0",
  "B2D1",
  "B2D2",
  "B2D3",
]);
const descriptiveTags = new Set([
  "dmnd",
  "dmdd",
  "vued",
  "targ",
  "meta",
  "tech",
  "psid",
  "pseq",
  "calt",
]);

function scrubProfile(bytes: Bytes) {
  const src = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  check(
    bytes.length >= 132 &&
      src.getUint32(0) === bytes.length &&
      matches(bytes.subarray(36), "acsp"),
  );
  check(bytes[8] === 2 || bytes[8] === 4);
  const count = src.getUint32(128);
  check(count > 0 && count <= 256 && 132 + count * 12 <= bytes.length);
  const tags = new Map<string, Bytes>();
  const payloads = new Map<number, Bytes>();
  for (let i = 0; i < count; i++) {
    const pos = 132 + 12 * i;
    const tag = String.fromCharCode(...bytes.subarray(pos, pos + 4));
    const offset = src.getUint32(pos + 4);
    const length = src.getUint32(pos + 8);
    check(
      offset >= 132 + count * 12 &&
        offset % 4 === 0 &&
        length >= 8 &&
        offset + length <= bytes.length,
    );
    if (descriptiveTags.has(tag)) continue;
    check(!tags.has(tag));
    if (tag === "desc" || tag === "cprt") {
      tags.set(tag, label(bytes[8] === 4, tag === "desc"));
      continue;
    }
    check(colorTags.has(tag));
    const payload = payloads.get(offset) ?? bytes.subarray(offset, offset + length);
    check(payload.length === length);
    payloads.set(offset, payload);
    tags.set(tag, payload);
  }
  check(tags.has("wtpt"));
  // Rebuild the table, omitting unused bytes and preserving shared curves.
  const table = new Uint8Array(132 + tags.size * 12);
  table.set(bytes.subarray(0, 128));
  // Neutral valid creation date, no device, platform, creator or stale profile ID.
  table.set([7, 208, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0], 24);
  table.fill(0, 40, 44);
  table.fill(0, 48, 56);
  table.fill(0, 80, 128);
  const view = new DataView(table.buffer);
  view.setUint32(128, tags.size);
  const parts = [table];
  const offsets = new Map<Bytes, number>();
  let size = table.length;
  let pos = 132;
  for (const [tag, data] of tags) {
    if (!offsets.has(data)) {
      offsets.set(data, size);
      const padding = new Uint8Array((4 - (data.length % 4)) % 4);
      size += data.length + padding.length;
      check(size <= profileLimit);
      parts.push(data, padding);
    }
    table.set(encoder.encode(tag), pos);
    view.setUint32(pos + 4, offsets.get(data)!);
    view.setUint32(pos + 8, data.length);
    pos += 12;
  }
  view.setUint32(0, size);
  return join(parts);
}

export async function cleanProfile(blocks: Block[]) {
  try {
    const [{ kind, data }] = blocks;
    if (kind === "APP2") {
      const parts = blocks.slice().sort((a, b) => a.data[12] - b.data[12]);
      check(parts.every(({ data }, i) => data[12] === i + 1 && data[13] === parts.length));
      const profile = scrubProfile(join(parts.map(({ data }) => data.subarray(14))));
      // APP2 payload limit minus the ICC identifier and the two sequence bytes.
      const chunkSize = 65519;
      const count = Math.ceil(profile.length / chunkSize);
      check(count <= 255);
      return join(
        Array.from({ length: count }, (_, i) => {
          const part = profile.subarray(i * chunkSize, (i + 1) * chunkSize);
          const header = new Uint8Array(18);
          header.set([0xff, 0xe2]);
          new DataView(header.buffer).setUint16(2, part.length + 16);
          header.set(encoder.encode("ICC_PROFILE\0"), 4);
          header.set([i + 1, count], 16);
          return join([header, part]);
        }),
      );
    }
    check(blocks.length === 1);
    if (kind === "ICCP") return scrubProfile(data);
    const end = data.indexOf(0);
    check(end > 0 && end <= 79 && data[end + 1] === 0);
    const profile = await transform(
      data.subarray(end + 2),
      new DecompressionStream("deflate"),
    );
    const deflated = await transform(
      scrubProfile(profile),
      new CompressionStream("deflate"),
    );
    return join([encoder.encode("ICC\0\0"), deflated]);
  } catch {
    throw new ColorProfileError(
      "The identifiers in this color profile can’t be safely removed.",
    );
  }
}
