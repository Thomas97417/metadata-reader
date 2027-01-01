"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useImageContext } from "@/context/image-context";
import type { Example } from "@/data/examples";

export function useExample() {
  const router = useRouter();
  const { openImage } = useImageContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function inspectExample(example: Example) {
    setLoading(true);
    setError("");
    try {
      // Fetch the original file. Image optimizers can strip its XMP fields.
      const response = await fetch(`/artwork/${example.id}.webp`);
      if (!response.ok) throw new Error("Example unavailable");
      const blob = await response.blob();
      openImage(new File([blob], `${example.id}.webp`, { type: "image/webp" }));
      router.push("/extract");
    } catch {
      setError("Couldn’t load the example. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return { inspectExample, loading, error };
}
