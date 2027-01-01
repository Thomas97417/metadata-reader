"use client";

import { useState } from "react";
import { useOpenImages } from "./use-open-images";
import type { Example } from "@/data/examples";

export function useExample() {
  const { openImages } = useOpenImages();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function inspectExample(...examples: Example[]) {
    setLoading(true);
    setError("");
    try {
      // Fetch the original files. Image optimizers can strip their XMP fields.
      const files = await Promise.all(
        examples.map(async (example) => {
          const name = `${example.id}.webp`;
          const response = await fetch(`/artwork/${name}`);
          if (!response.ok) throw new Error("Example unavailable");
          return new File([await response.blob()], name, { type: "image/webp" });
        }),
      );
      openImages(files);
    } catch {
      setError("Couldn’t load the example. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return { inspectExample, loading, error };
}
