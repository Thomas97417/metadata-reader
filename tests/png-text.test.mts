import { test } from "node:test";
import assert from "node:assert/strict";
import exifr from "exifr";
import sharp from "sharp";
import { pngChunk } from "../lib/clean/blocks.ts";
import { generationInfo } from "../lib/generation.ts";
import { recoverPngText } from "../lib/png-text.ts";

async function sample(...chunks: Uint8Array[]) {
  const png = await sharp({
    create: { width: 2, height: 2, channels: 3, background: "white" },
  })
    .png()
    .toBuffer();
  const bytes = Buffer.concat([png.subarray(0, 33), ...chunks, png.subarray(33)]);
  const file = new File([bytes], "sample.png", { type: "image/png" });
  const parsed = await exifr.parse(bytes, { xmp: true, iptc: true });
  return recoverPngText(file, parsed);
}

test("PNG prompts retain Latin-1 spaces and accented characters in Raw data and Extract", async () => {
  const prompt = "the\u00a0best\u00a0quality, café";
  const text = prompt + "\nNegative prompt: ciel\u00a0gris\nSteps: 30, Seed: 42";
  const metadata = await sample(
    pngChunk("tEXt", Buffer.from("parameters\0" + text, "latin1")),
    pngChunk("tEXt", Buffer.from("Title\0雪 ❄", "utf8")),
  );
  assert.equal(metadata.parameters, text);
  assert.equal(metadata.Title, "雪 ❄");
  const generation = generationInfo(metadata);
  assert.equal(generation?.raw, text);
  assert.equal(generation?.positive, prompt);
  assert.equal(generation?.negative, "ciel\u00a0gris");
});

test("genuine UTF-8 question marks and replacement characters are preserved", async () => {
  const text = "Café? 雪 \uFFFD";
  const metadata = await sample(
    pngChunk("tEXt", Buffer.from("parameters\0" + text, "utf8")),
  );
  assert.equal(metadata.parameters, text);
  assert.equal(generationInfo(metadata)?.raw, text);
});

test("ordinary spaces and valid Unicode do not trigger a second file read", async () => {
  const file = new File([], "sample.png", { type: "image/png" });
  const metadata = { parameters: "sky and snow, étoile ✨" };
  let reads = 0;
  file.arrayBuffer = async () => {
    reads++;
    return new ArrayBuffer(0);
  };
  assert.equal(await recoverPngText(file, metadata), metadata);
  assert.equal(reads, 0);
});
