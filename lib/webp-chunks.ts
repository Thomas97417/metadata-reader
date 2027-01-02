// RIFF chunk lengths exclude their header and optional alignment byte (RFC 9649).
export function* webpChunks(buffer: ArrayBuffer) {
  const view = new DataView(buffer);
  const tag = (offset: number) => String.fromCharCode(...new Uint8Array(buffer, offset, 4));
  if (buffer.byteLength < 12 || tag(0) !== "RIFF" || tag(8) !== "WEBP") {
    throw new Error("Invalid WebP file");
  }
  const limit = view.getUint32(4, true) + 8;
  if (limit > buffer.byteLength) throw new Error("Truncated WebP file");

  yield* webpImageChunks(buffer, 12, limit);
}

// An animation frame has its own sequence of padded RIFF subchunks.
export function* webpImageChunks(buffer: ArrayBuffer, offset: number, limit: number) {
  const view = new DataView(buffer);
  let hasImage = false;
  while (offset < limit) {
    if (offset + 8 > limit) throw new Error("Truncated WebP header");
    const chunkId = String.fromCharCode(...new Uint8Array(buffer, offset, 4));
    const chunkSize = view.getUint32(offset + 4, true);
    const chunkDataOffset = offset + 8;
    const end = chunkDataOffset + chunkSize + (chunkSize % 2);
    if (end > limit || (chunkId === "VP8X" && chunkSize < 10)) {
      throw new Error("Invalid WebP chunk");
    }
    if (chunkId === "VP8 " || chunkId === "VP8L" || chunkId === "ANMF") hasImage = true;
    yield { chunkId, chunkSize, chunkDataOffset, offset, end };
    offset = end;
  }
  if (!hasImage) throw new Error("Missing WebP image data");
}
