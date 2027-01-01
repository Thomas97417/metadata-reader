"use client";

import type { Metadata } from "@/lib/types";
import { createContext, type ReactNode, useContext, useEffect, useState } from "react";

type SelectedImage = {
  file: File;
  preview: string;
  metadata: Metadata | null;
  status: "reading" | "ready" | "error";
};

type ImageContextType = {
  image: SelectedImage | null;
  openImage: (file: File) => void;
  clearImage: () => void;
};

const ImageContext = createContext<ImageContextType | undefined>(undefined);

export function ImageContextProvider({ children }: { children: ReactNode }) {
  const [image, setImage] = useState<SelectedImage | null>(null);
  const preview = image?.preview;

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  async function openImage(file: File) {
    const preview = URL.createObjectURL(file);
    setImage({ file, preview, status: "reading", metadata: null });

    // Keep the preview and the read together, even across route changes.
    try {
      const { isWebpFile, parseWebpMetadata } = await import("@/lib/webp-parser");
      const metadata = isWebpFile(file)
        ? await parseWebpMetadata(file)
        : await (await import("exifr")).parse(file);
      setImage((current) =>
        current?.preview === preview
          ? { ...current, metadata: metadata ?? null, status: "ready" }
          : current,
      );
    } catch {
      setImage((current) =>
        current?.preview === preview ? { ...current, status: "error" } : current,
      );
    }
  }

  return (
    <ImageContext.Provider value={{ image, openImage, clearImage: () => setImage(null) }}>
      {children}
    </ImageContext.Provider>
  );
}

export function useImageContext() {
  const context = useContext(ImageContext);
  if (!context) throw new Error("Missing ImageContextProvider");
  return context;
}
