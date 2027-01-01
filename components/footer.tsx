import Link from "next/link";
import { ArrowUpRightIcon } from "@heroicons/react/20/solid";
import { Brand } from "@/components/ui/brand";

export default function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="shell grid items-center gap-y-7 py-9 sm:grid-cols-[auto_1fr] md:py-12 lg:flex lg:justify-between">
        <Brand />
        <nav
          aria-label="Footer"
          className="grid grid-cols-3 gap-x-5 gap-y-4 text-sm text-muted-foreground min-[480px]:flex sm:order-last sm:col-span-2 sm:gap-x-7 lg:order-none xl:gap-x-8"
        >
          <Link className="hover:text-foreground" href="/extract">
            Extract
          </Link>
          <Link className="hover:text-foreground" href="/clean">
            Clean
          </Link>
          <Link className="hover:text-foreground" href="/faq">
            FAQ
          </Link>
          <Link className="hover:text-foreground" href="/terms">
            Terms
          </Link>
          <Link className="hover:text-foreground" href="/privacy">
            Privacy
          </Link>
          <a
            href="mailto:contact@metadata-reader.com"
            className="inline-flex items-center gap-1 hover:text-foreground"
          >
            Contact <ArrowUpRightIcon className="size-3.5" />
          </a>
        </nav>
        <p className="text-[13px] text-muted-foreground sm:justify-self-end">
          © {new Date().getFullYear()} Metadata Reader
        </p>
      </div>
    </footer>
  );
}
