import { CommandLineIcon } from "@heroicons/react/24/outline";

export default function Compatibility() {
  return (
    <section aria-label="Compatibility" className="border-y border-border bg-card/60">
      <div className="shell flex flex-wrap items-center justify-center gap-x-[4.2vw] gap-y-5 py-7 text-foreground/80 lg:justify-between lg:gap-4 lg:py-9">
        <h2 className="w-full text-center font-mono text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase sm:w-auto sm:text-left sm:text-xs">
          Works with
        </h2>
        <div className="flex items-center gap-[0.45em] text-[clamp(0.82rem,1.65vw,1.5rem)] font-[650] tracking-[-0.05em]">
          <svg
            className="size-[1.25em]"
            viewBox="0 0 32 32"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M2 5a3 3 0 0 1 3-3h10v7H9v14h6v7H5a3 3 0 0 1-3-3zM18 2h9a3 3 0 0 1 3 3v4H18zM18 23h12v4a3 3 0 0 1-3 3h-9zM12 12h13v8H12z" />
          </svg>
          ComfyUI
        </div>
        <div className="flex items-center gap-[0.45em] text-[clamp(0.7rem,1.38vw,1.25rem)] font-bold tracking-[-0.04em]">
          <CommandLineIcon strokeWidth={2} className="size-[1.55em]" /> AUTOMATIC1111
        </div>
        <div className="flex items-center gap-[0.4em] text-[clamp(0.82rem,1.65vw,1.5rem)] font-semibold tracking-[-0.045em]">
          <svg
            className="size-[1.35em]"
            viewBox="0 0 32 32"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M27.8 2C17.9 1.6 9 5.2 7.1 16.8l-.4 3.4 4.7-6.8c2.8-3.1 7.4-6.4 11.6-7.5-6 3.4-11.2 9.5-14.9 16.7L5 29.5l2 .5c1.7-3.3 2.8-6.3 4.1-7.7 5.4.4 8.8-2.1 11.9-6.3l-5 .3 6.4-3.5C26 9.8 27.1 6.7 27.8 2Z" />
          </svg>
          NovelAI
        </div>
        <div className="hidden items-center gap-2 border-l pl-10 font-mono text-xs font-medium xl:pl-16 lg:flex">
          {["PNG", "JPEG", "WebP"].map((item) => (
            <span key={item} className="rounded-md border border-input px-2.5 py-1.5">
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
