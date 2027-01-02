// Keep basenames intact on case-insensitive and Unicode-normalizing filesystems.
export function archivePaths(names: string[]) {
  const keys = names.map((name) => name.normalize("NFC").toLowerCase());
  const reserved = new Set(keys);
  const seen = new Set<string>();
  let folder = 1;
  return names.map((name, i) => {
    if (
      !name ||
      name === "." ||
      name === ".." ||
      /[\\/]/.test(name) ||
      name.includes("\0") ||
      /^[a-z]:/i.test(name)
    )
      throw new Error("Unsafe ZIP path");
    if (!seen.has(keys[i])) {
      seen.add(keys[i]);
      return name;
    }
    while (reserved.has(String(folder))) folder++;
    return folder++ + "/" + name;
  });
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

export async function downloadArchive(items: { cleaned?: File }[]) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const copies = items.map(({ cleaned }) => {
    if (!cleaned) throw new Error("Incomplete batch");
    return cleaned;
  });
  const paths = archivePaths(copies.map((file) => file.name));
  copies.forEach((file, i) => zip.file(paths[i], file, { createFolders: false }));
  download(await zip.generateAsync({ type: "blob" }), "cleaned_images.zip");
}
