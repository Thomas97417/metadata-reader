import type { Metadata } from "next";
import Workspace from "@/components/workspace";

const description =
  "Read image metadata and AI prompts, then download a cleaned copy. Inspect one image or clean a batch of PNG, JPEG, or WebP files in your browser.";

export const metadata: Metadata = {
  title: "Image Metadata Tools",
  description,
  alternates: { canonical: "/tools" },
  openGraph: {
    title: "Image Metadata Tools | Metadata Reader",
    description,
    url: "/tools",
  },
};

export default function ToolsPage() {
  return <Workspace />;
}
