export function cleanedName(original: string, suffix: string, index = 1) {
  const dot = original.lastIndexOf(".");
  const base = dot > 0 ? original.slice(0, dot) : original;
  const extension = dot > 0 ? original.slice(dot) : "";
  const number = index > 1 ? ` (${index})` : "";
  return `${base}${suffix}${number}${extension}`.replace(/[\\/]/g, "_");
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadArchive(items: { cleaned?: File }[], suffix: string) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const { cleaned } of items) {
    if (!cleaned) continue;
    let index = 1;
    let name = cleanedName(cleaned.name, suffix);
    while (zip.file(name)) name = cleanedName(cleaned.name, suffix, ++index);
    zip.file(name, cleaned);
  }
  download(await zip.generateAsync({ type: "blob" }), "cleaned_images.zip");
}
