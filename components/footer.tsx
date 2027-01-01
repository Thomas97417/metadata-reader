import Link from "next/link";
import { ArrowUpRightIcon } from "@heroicons/react/20/solid";
import { Brand } from "@/components/ui/brand";

export default function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-7 py-9 md:py-12">
        <Brand />
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground md:gap-x-8">
          <Link className="hover:text-foreground" href="/extract">
            Extract
          </Link>
          <Link className="hover:text-foreground" href="/clean">
            Clean
          </Link>
          <Link className="hover:text-foreground" href="/faq">
            FAQ
          </Link>
          <a
            href="mailto:contact@metadata-reader.com"
            className="inline-flex items-center gap-1 hover:text-foreground"
          >
            Contact <ArrowUpRightIcon className="size-3.5" />
          </a>
        </div>
        <p className="text-[13px] text-muted-foreground">
          © {new Date().getFullYear()} Metadata Reader
        </p>
      </div>
    </footer>
  );
}
