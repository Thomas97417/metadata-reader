import Link from "next/link";
import Image from "next/image";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/buttons/button";

export default function NotFound() {
  return (
    <main className="shell grid min-h-[calc(100svh-14rem)] items-center gap-10 py-12 md:grid-cols-2">
      <div>
        <p className="eyebrow mb-6">Error 404</p>
        <h1 className="display">
          Page <em>not found.</em>
        </h1>
        <p className="mt-4 mb-8 text-muted-foreground">
          This page may have moved or the link may be incorrect.
        </p>
        <Button asChild variant="ink">
          <Link href="/">
            <ArrowLeftIcon />
            Back to home
          </Link>
        </Button>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
        <Image
          src="/artwork/orbit.webp"
          fill
          unoptimized
          className="object-cover object-right"
          alt="An astronaut exploring a distant planet"
        />
      </div>
    </main>
  );
}
