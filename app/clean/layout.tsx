import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Clean Image Metadata",
  alternates: { canonical: "/clean" },
  description:
    "Remove image metadata before sharing — EXIF, GPS, AI generation data, and more. Check your cleaned copies in your browser.",
  openGraph: {
    url: "/clean",
    title: "Clean Image Metadata | Metadata Reader",
    description:
      "Strip EXIF, GPS, and AI generation metadata from images before sharing. Runs in your browser.",
  },
};

export default function CleanLayout({ children }: { children: React.ReactNode }) {
  return children;
}
