import Link from "next/link";

export function Brand() {
  return (
    <Link
      href="/"
      className="inline-flex w-fit items-center gap-2.5 whitespace-nowrap text-[1.2rem] font-[675] tracking-[-0.055em] sm:text-[1.4rem]"
    >
      <svg viewBox="0 0 36 36" aria-hidden="true" className="size-[1.6em]" fill="none">
        <path
          d="M3 12V6a3 3 0 0 1 3-3h6m12 0h6a3 3 0 0 1 3 3v6m0 12v6a3 3 0 0 1-3 3h-6m-12 0H6a3 3 0 0 1-3-3v-6"
          stroke="currentColor"
          strokeWidth="2.7"
          strokeLinecap="round"
        />
        <path
          fill="var(--vermillion)"
          d="M7.5 18a10.5 10.5 0 1 1 21 0ZM7.6 19.8h20.8q-.24 1.5-.99 2.85H8.59q-.75-1.35-.99-2.85ZM9.7 24.5h16.6a10.5 10.5 0 0 1-16.6 0Z"
        />
      </svg>
      Metadata Reader
    </Link>
  );
}
