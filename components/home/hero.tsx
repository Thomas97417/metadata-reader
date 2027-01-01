"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowUpRightIcon,
  Bars3BottomLeftIcon,
  CubeIcon,
  HashtagIcon,
  LockClosedIcon,
} from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/buttons/button";
import { EraserIcon, ScanIcon } from "@/components/ui/tool-icons";
import { useImageContext } from "@/context/image-context";
import { examples, type Example } from "@/data/examples";
import { useExample } from "@/hooks/use-example";
import { useFileUpload } from "@/hooks/use-file-upload";
import styles from "./hero.module.css";

function Annotations({ example }: { example: Example }) {
  return (
    <dl className={styles.annotations} aria-label="Sample metadata">
      <div className={styles.model}>
        <dt>
          <CubeIcon />
          Model
        </dt>
        <dd>{example.model}</dd>
      </div>
      <div className={styles.prompt}>
        <dt>
          <Bars3BottomLeftIcon />
          Prompt
        </dt>
        <dd>{example.prompt}</dd>
      </div>
      <div className={styles.seed}>
        <dt>
          <HashtagIcon />
          Seed
        </dt>
        <dd>{example.seed}</dd>
      </div>
    </dl>
  );
}

export default function Hero() {
  const [example, setExample] = useState<Example>(examples[0]);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const router = useRouter();
  const { openImage } = useImageContext();
  const { inspectExample, loading, error: exampleError } = useExample();
  const { isDragging, dropProps, error } = useFileUpload(([file]) => {
    openImage(file);
    router.push("/extract");
  });

  function moveExample(step: number) {
    const index = (examples.indexOf(example) + step + examples.length) % examples.length;
    setExample(examples[index]);
    return index;
  }

  return (
    <section className={styles.hero} {...dropProps} aria-labelledby="hero-title">
      <div className={`shell ${styles.content}`}>
        <div className={styles.copy}>
          <div className="eyebrow">AI image metadata</div>
          <h1 id="hero-title" className={`display ${styles.title}`}>
            Read between
            <br />
            the <em>pixels.</em>
          </h1>
          <p className={styles.intro}>
            Reveal the prompts, models, and settings behind AI&nbsp;images, or strip
            metadata before sharing.
          </p>
          <div className={styles.actions}>
            <Button asChild size="lg">
              <Link href="/extract">
                <ScanIcon />
                Extract metadata
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/clean">
                <EraserIcon />
                Clean metadata
              </Link>
            </Button>
          </div>
          <p className={styles.privacy}>
            <LockClosedIcon className="size-4" strokeWidth={1.8} />
            Your images never leave your device
          </p>
        </div>
      </div>

      <div
        className={styles.stage}
        onTouchStart={({ touches }) => {
          touchStart.current =
            touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
        }}
        onTouchEnd={({ changedTouches }) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start) return;
          const dx = changedTouches[0].clientX - start.x;
          const dy = changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) moveExample(dx < 0 ? 1 : -1);
        }}
      >
        {examples.map((item, index) => (
          <Image
            key={item.id}
            src={`/artwork/${item.id}.webp`}
            alt={item.alt}
            fill
            unoptimized
            preload={index === 0}
            className={styles.art}
            data-visible={item === example}
            aria-hidden={item !== example}
            draggable={false}
          />
        ))}
        <div aria-live="polite">
          <Annotations example={example} key={example.id} />
        </div>

        <div className={styles.controls}>
          <div
            className={styles.picker}
            role="group"
            aria-label="Choose an example"
            onKeyDown={(event) => {
              if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
              event.preventDefault();
              const next = moveExample(event.key === "ArrowRight" ? 1 : -1);
              event.currentTarget.querySelectorAll("button")[next].focus();
            }}
          >
            {examples.map((item) => (
              <button
                type="button"
                key={item.id}
                aria-label={item.alt}
                aria-pressed={item === example}
                tabIndex={item === example ? 0 : -1}
                onClick={() => setExample(item)}
              >
                <Image
                  src={`/artwork/${item.id}.webp`}
                  alt=""
                  fill
                  unoptimized
                  draggable={false}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            className={styles.try}
            disabled={loading}
            onClick={() => inspectExample(example)}
          >
            {loading ? "Opening…" : "Try this example"}{" "}
            <ArrowUpRightIcon className="size-4" strokeWidth={2} />
          </button>
        </div>
      </div>
      {(error || exampleError) && (
        <p
          role="alert"
          className="absolute bottom-22 left-[var(--gutter)] z-10 max-w-[86%] rounded-xl border bg-card px-4 py-2 text-sm text-destructive min-[861px]:bottom-4"
        >
          {exampleError || error}
        </p>
      )}
      {isDragging && (
        <div className="pointer-events-none absolute inset-3 z-10 grid place-content-center rounded-2xl border-2 border-dashed border-primary bg-background/85 text-center text-xl font-medium backdrop-blur-md">
          <ScanIcon className="mx-auto mb-4 size-10 text-primary" />
          Drop an image to read its metadata
        </div>
      )}
    </section>
  );
}
