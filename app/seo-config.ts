const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://metadata-reader.com";

export const seoConfig = {
  siteName: "Metadata Reader",
  siteUrl: SITE_URL,
  defaultDescription:
    "Extract and clean image metadata for free. Read AI generation prompts, EXIF data, and more directly in your browser without uploading your images.",
  keywords: [
    "image metadata",
    "EXIF reader",
    "AI image metadata",
    "extract image metadata",
    "clean image metadata",
    "remove EXIF data",
    "Stable Diffusion metadata",
    "ComfyUI metadata",
    "image privacy",
    "metadata remover",
  ],
} as const;
