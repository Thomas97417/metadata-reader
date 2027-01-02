import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { cleanImage } from "../lib/clean-image.ts";
import { ColorProfileError, pngChunk, readBlocks } from "../lib/clean/blocks.ts";
import { verifyCopy } from "../lib/clean/verify.ts";
import { archivePaths } from "../lib/download.ts";

const privateText = "TEST-PRIVATE";

function picture() {
  const pixels = Buffer.from(Array.from({ length: 19 * 23 * 4 }, (_, i) => (i * 29) % 256));
  return sharp(pixels, { raw: { width: 19, height: 23, channels: 4 } });
}

function image(bytes: Buffer, format: string) {
  return new File([bytes], "Étude.01." + format.toUpperCase(), { type: "image/" + format });
}

async function decoded(bytes: Buffer) {
  const decoder = sharp(bytes, { animated: true });
  const { orientation, delay, loop, pages, hasAlpha, hasProfile } =
    await decoder.metadata();
  return {
    orientation: orientation ?? 1,
    delay,
    loop,
    pages,
    hasAlpha,
    hasProfile,
    pixels: await decoder.raw().toBuffer({ resolveWithObject: true }),
  };
}

async function copies(source: Buffer, format: string) {
  const file = image(source, format);
  const original = await decoded(source);
  const results = [];
  for (const options of [undefined, { keepColorProfile: true }]) {
    const { cleaned, report } = await cleanImage(file, options);
    assert.equal(
      report.keptOriginalProfile,
      !!(options?.keepColorProfile && original.hasProfile),
    );
    assert.equal(cleaned.name, file.name);
    assert.equal(cleaned.type, file.type);
    const bytes = Buffer.from(await cleaned.arrayBuffer());
    assert(!bytes.includes(privateText));
    assert.deepEqual(await decoded(bytes), original);
    const second = await cleanImage(cleaned, options);
    assert.deepEqual(Buffer.from(await second.cleaned.arrayBuffer()), bytes);
    assert.deepEqual(second.report.removed, []);
    results.push({ bytes, report });
  }
  assert.deepEqual(Buffer.from(await file.arrayBuffer()), source);
  return results;
}

for (const format of ["jpeg", "webp", "png"] as const) {
  test(
    format + " preserves rotation, transparency and Display P3 color without renaming",
    async () => {
      const source = await picture()
        .withMetadata({ orientation: 6 })
        .withIccProfile("p3")
        .withExif({
          IFD0: { Artist: privateText },
        })
        .toFormat(format)
        .toBuffer();
      const before = await sharp(source).metadata();
      assert.equal(before.orientation, 6);
      assert(source.includes(privateText));
      const [cleaned, kept] = await copies(source, format);
      assert.deepEqual((await sharp(kept.bytes).metadata()).icc, before.icc);
      assert.notDeepEqual((await sharp(cleaned.bytes).metadata()).icc, before.icc);
      assert(cleaned.report.removed.includes("Color profile identifiers"));
      assert(cleaned.report.retained.includes("Orientation"));
    },
  );
}

function segment(marker: number, body: Buffer) {
  const head = Buffer.from([255, marker, 0, 0]);
  head.writeUInt16BE(body.length + 2, 2);
  return Buffer.concat([head, body]);
}

test("progressive JPEG removes APP12, comments, late EXIF, APP11 and post-EOI bytes", async () => {
  const jpeg = await picture().jpeg({ progressive: true }).toBuffer();
  const marker = Buffer.from([0xff, 0xda]);
  const second = jpeg.indexOf(marker, jpeg.indexOf(marker) + 2);
  assert(second > 0);
  const tiff = await picture()
    .withExif({ IFD0: { Artist: privateText } })
    .jpeg()
    .toBuffer();
  const start = tiff.indexOf("Exif\0\0");
  assert(start > 0);
  const app1 = tiff.subarray(start - 4, start - 2 + tiff.readUInt16BE(start - 2));
  const source = Buffer.concat([
    jpeg.subarray(0, 2),
    segment(0xec, Buffer.from("Ducky\0" + privateText)),
    segment(0xeb, Buffer.from("JP" + privateText)),
    jpeg.subarray(2, second),
    app1,
    segment(0xfe, Buffer.from(privateText)),
    jpeg.subarray(second),
    Buffer.from(privateText),
  ]);
  for (const { bytes, report } of await copies(source, "jpeg")) {
    assert.deepEqual(bytes, jpeg);
    assert.deepEqual(report.removed, [
      "JPEG APP12",
      "JPEG APP11",
      "EXIF details",
      "Comments",
      "Trailing data",
    ]);
  }
  const duplicate = Buffer.concat([source.subarray(0, 2), app1, source.subarray(2)]);
  for (const { bytes } of await copies(duplicate, "jpeg")) assert.deepEqual(bytes, jpeg);
});

test("cleaning reassembles multipart ICC profiles without changing colors", async () => {
  const jpeg = await picture().withIccProfile("p3").jpeg().toBuffer();
  const start = jpeg.indexOf("ICC_PROFILE\0") - 4;
  assert(start > 0);
  const end = start + 2 + jpeg.readUInt16BE(start + 2);
  const profile = jpeg.subarray(start + 18, end);
  const part = (index: number, data: Buffer) =>
    segment(
      0xe2,
      Buffer.concat([Buffer.from("ICC_PROFILE\0"), Buffer.from([index, 2]), data]),
    );
  const split = Buffer.concat([
    jpeg.subarray(0, start),
    part(1, profile.subarray(0, 150)),
    part(2, profile.subarray(150)),
    jpeg.subarray(end),
  ]);
  const [cleaned, kept] = await copies(split, "jpeg");
  assert.deepEqual(kept.bytes, split);
  assert(cleaned.report.removed.includes("Color profile identifiers"));
});

function pngBlock(kind: string, data: Buffer) {
  return Buffer.from(pngChunk(kind, data));
}

test("PNG preserves color and alpha while removing prompts, private chunks and trailing bytes", async () => {
  const png = await picture().png().toBuffer();
  const gamma = pngBlock("gAMA", Buffer.from([0, 0, 177, 143]));
  const source = Buffer.concat([
    png.subarray(0, 33),
    gamma,
    pngBlock("tEXt", Buffer.from("parameters\0" + privateText)),
    pngBlock("prIV", Buffer.from(privateText)),
    png.subarray(33),
    Buffer.from(privateText),
  ]);
  for (const { bytes } of await copies(source, "png")) assert(bytes.includes(gamma));
});

test("APNG preserves both frames and their timing while removing interleaved comments", async () => {
  const png = await picture().png().toBuffer();
  const other = await picture().negate().png().toBuffer();
  const start = png.indexOf("IDAT") - 4;
  const second = other.indexOf("IDAT");
  const frame = (sequence: number) => {
    const control = Buffer.alloc(26);
    control.writeUInt32BE(sequence);
    control.writeUInt32BE(19, 4);
    control.writeUInt32BE(23, 8);
    control.writeUInt16BE(sequence + 1, 20);
    control.writeUInt16BE(10, 22);
    return pngBlock("fcTL", control);
  };
  const head = Buffer.concat([
    png.subarray(0, start),
    pngBlock("acTL", Buffer.from([0, 0, 0, 2, 0, 0, 0, 0])),
    frame(0),
    png.subarray(start, -12),
  ]);
  const tail = Buffer.concat([
    frame(1),
    pngBlock(
      "fdAT",
      Buffer.concat([
        Buffer.from([0, 0, 0, 2]),
        other.subarray(second + 4, second + 4 + other.readUInt32BE(second - 4)),
      ]),
    ),
    png.subarray(-12),
  ]);
  const source = Buffer.concat([
    head,
    pngBlock("tEXt", Buffer.from("Note\0" + privateText)),
    tail,
  ]);
  for (const { bytes, report } of await copies(source, "png")) {
    assert.deepEqual(bytes, Buffer.concat([head, tail]));
    assert(report.retained.includes("Animation"));
  }
});

test("WebP cleans frame subchunks, retaining alpha and every frame and delay", async () => {
  const raw = Buffer.alloc(16 * 16 * 4 * 2, 220);
  raw.fill(80, 0, raw.length / 2);
  const webp = await sharp(raw, {
    raw: { width: 16, height: 32, channels: 4, pageHeight: 16 },
  })
    .webp({ delay: [120, 260], loop: 3 })
    .toBuffer();
  const index = webp.indexOf("ANMF");
  assert(index > 0);
  const size = webp.readUInt32LE(index + 4);
  const end = index + 8 + size;
  const extra = Buffer.from("XMP \x0c\0\0\0" + privateText);
  const source = Buffer.concat([webp.subarray(0, end), extra, webp.subarray(end)]);
  source.writeUInt32LE(size + extra.length, index + 4);
  source.writeUInt32LE(source.length - 8, 4);
  for (const { bytes, report } of await copies(source, "webp")) {
    assert.deepEqual(bytes, webp);
    assert(report.retained.includes("Animation"));
    assert(report.removed.includes("Frame metadata"));
  }
});

test("preserving a profile never bypasses image safety checks", async () => {
  const jpeg = await picture().jpeg().toBuffer();
  const mpo = Buffer.concat([
    jpeg.subarray(0, 2),
    segment(0xe2, Buffer.from("MPF\0")),
    jpeg.subarray(2),
  ]);
  await assert.rejects(cleanImage(image(mpo, "jpeg")), /HDR/);
  await assert.rejects(cleanImage(image(mpo, "jpeg"), { keepColorProfile: true }), /HDR/);
  for (const format of ["jpeg", "webp", "png"] as const) {
    const bytes = await picture().toFormat(format).toBuffer();
    await assert.rejects(cleanImage(image(bytes.subarray(0, -2), format)));
  }
});

test("an unknown ICC tag requires explicit consent for each file", async () => {
  const odd = await picture()
    .withIccProfile("srgb")
    .withExif({ IFD0: { Artist: privateText } })
    .jpeg()
    .toBuffer();
  const tag = odd.indexOf("desc");
  assert(tag > 0);
  odd.write("abcd", tag);
  const file = image(odd, "jpeg");
  await assert.rejects(cleanImage(file), ColorProfileError);
  const { cleaned, report } = await cleanImage(file, { keepColorProfile: true });
  const bytes = Buffer.from(await cleaned.arrayBuffer());
  assert(report.keptOriginalProfile);
  assert(report.retained.includes("ICC color profile"));
  assert(!report.removed.includes("Color profile identifiers"));
  assert(!bytes.includes(privateText));
  assert.equal(cleaned.name, file.name);
  assert.deepEqual((await sharp(bytes).metadata()).icc, (await sharp(odd).metadata()).icc);
  assert.deepEqual(await decoded(bytes), await decoded(odd));
  await assert.rejects(cleanImage(image(odd, "jpeg")), ColorProfileError);
});

test("verification rejects both unexpected metadata and changed image data", async () => {
  const png = await picture().png().toBuffer();
  const blocks = readBlocks(new Uint8Array(png), "image/png");
  const extra = pngBlock("tEXt", Buffer.from("Comment\0" + privateText));
  const dirty = Buffer.concat([png.subarray(0, 33), extra, png.subarray(33)]);
  const changed = await picture().negate().png().toBuffer();
  for (const copy of [dirty, changed]) {
    assert.throws(
      () => verifyCopy(blocks, new Uint8Array(copy), "image/png"),
      /verification/,
    );
  }
});

test("ZIP paths keep filenames intact, including duplicates and equivalent spellings", () => {
  const names = ["Été.JPG", "Été.JPG", "été.jpg", "e\u0301te\u0301.jpg", "file.png", "1"];
  assert.deepEqual(archivePaths(names), [
    names[0],
    "2/" + names[1],
    "3/" + names[2],
    "4/" + names[3],
    "file.png",
    "1",
  ]);
  assert.throws(() => archivePaths(["../outside.jpg"]));
});
