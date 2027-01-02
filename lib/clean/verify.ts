import {
  type Block,
  type Bytes,
  CleanError,
  equal,
  join,
  matches,
  readBlocks,
} from "./blocks.ts";
import { isExif, displayExif } from "./exif.ts";
import { isProfile } from "./icc.ts";

function verify(ok: unknown): asserts ok {
  if (!ok)
    throw new CleanError("The copy failed verification. Your original is unchanged.");
}

// Re-open the finished File. Compare the ordered image streams, not just
// the dimensions or the first frame. No metadata parser has to understand
// a private tag for the enclosing block to fail this check.
export function verifyCopy(
  original: Block[],
  copy: Bytes,
  type: string,
  replacementProfile?: Bytes,
) {
  const result = readBlocks(copy, type);
  const retained = new Set(["Image data"]);
  const png = type === "image/png";
  const jpeg = type === "image/jpeg";
  const exif = original.find((block) => isExif(type, block));
  const display = exif && displayExif(exif.data, jpeg);
  const remaining = result.filter((block) => isExif(type, block));
  verify(remaining.length === (display ? 1 : 0));
  if (display) {
    verify(equal(display.data, remaining[0].data));
    if (display.orientation !== 1) retained.add("Orientation");
    if (jpeg) retained.add("Chroma positioning");
  }

  function profiles(blocks: Block[]) {
    return blocks.filter((block) => isProfile(type, block)).map((block) => block.raw);
  }
  const icc = profiles(result);
  verify(equal(replacementProfile ?? join(profiles(original)), join(icc)));
  if (icc.length) retained.add("ICC color profile");

  function visual(blocks: Block[], output: boolean) {
    const parts: { kind: string; data: Bytes }[] = [];
    function inspect(block: Block, nested = false) {
      const { kind, data, raw, frame } = block;
      if (!nested && (isExif(type, block) || isProfile(type, block))) return;
      if (jpeg) {
        if (kind === "codec") parts.push({ kind, data: raw });
        else if (kind === "APP0" && matches(data, "JFIF\0")) {
          if (output) verify(data.length === 14 && !data[12] && !data[13]);
          parts.push({ kind, data: data.subarray(0, 12) });
          retained.add("JFIF density");
        } else if (kind === "APP14" && matches(data, "Adobe")) {
          verify(data.length === 12);
          parts.push({ kind, data });
          retained.add("Color transform");
        } else verify(!output);
      } else if (png) {
        if (["IHDR", "IDAT", "IEND", "PLTE"].includes(kind)) {
          // Required image structure.
        } else if (["acTL", "fcTL", "fdAT"].includes(kind)) retained.add("Animation");
        else if (kind === "tRNS") retained.add("Transparency");
        else if (kind === "pHYs") retained.add("Pixel density");
        else if (
          ["cHRM", "gAMA", "sRGB", "sBIT", "cICP", "mDCv", "cLLi", "bKGD"].includes(kind)
        )
          retained.add("Color settings");
        else {
          verify(!output);
          return;
        }
        if (kind === "IHDR" && [4, 6].includes(data[9])) retained.add("Transparency");
        parts.push({ kind, data: raw });
      } else if (["ALPH", "VP8 ", "VP8L"].includes(kind)) {
        if (kind === "ALPH") retained.add("Transparency");
        parts.push({ kind, data });
      } else if (nested) verify(!output);
      else if (kind === "VP8X") {
        if (output)
          verify(
            (data[0] & ~0x32) === (display ? 8 : 0) && !data[1] && !data[2] && !data[3],
          );
        if (data[0] & 16) retained.add("Transparency");
        parts.push({ kind, data: new Uint8Array([data[0] & 0x32, ...data.subarray(4)]) });
      } else if (kind === "ANIM") parts.push({ kind, data });
      else if (frame) {
        retained.add("Animation");
        parts.push({ kind, data: data.subarray(0, 16) });
        for (const child of frame) inspect(child, true);
      } else verify(!output);
    }
    for (const block of blocks) inspect(block);
    return parts;
  }

  const before = visual(original, false);
  const after = visual(result, true);
  verify(
    before.length === after.length &&
      before.every(
        (part, i) => part.kind === after[i].kind && equal(part.data, after[i].data),
      ),
  );
  return [...retained];
}
