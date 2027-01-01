import { ArrowRightIcon } from "@heroicons/react/20/solid";
import Link from "next/link";
import type { ReactNode } from "react";

type LegalPageProps = {
  title: ReactNode;
  summary: string;
  related: { href: string; label: string };
  sections: { title: string; content: ReactNode }[];
};

export default function LegalPage({ title, summary, related, sections }: LegalPageProps) {
  return (
    <main className="shell grid items-start gap-10 py-14 md:py-22 lg:grid-cols-[0.85fr_1.4fr] lg:gap-[7%]">
      <header className="lg:sticky lg:top-16">
        <h1 className="display">{title}</h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
          {summary}
        </p>
        <p className="mt-6 font-mono text-xs text-muted-foreground">
          Last updated <time dateTime="2027-01-01">January 1, 2027</time>
        </p>
        <Link
          href={related.href}
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          {related.label} <ArrowRightIcon className="size-4" />
        </Link>
      </header>

      <div className="divide-y border-t">
        {sections.map(({ title, content }, index) => (
          <section
            key={title}
            className="grid grid-cols-[auto_1fr] gap-3 py-7 sm:gap-6 sm:py-9"
          >
            <span aria-hidden="true" className="mt-1.5 font-mono text-xs text-primary">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0">
              <h2 className="text-xl font-[550] tracking-tight sm:text-2xl">{title}</h2>
              <div className="mt-3 max-w-[65ch] space-y-3 leading-[1.75] wrap-anywhere text-muted-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-foreground">
                {content}
              </div>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
