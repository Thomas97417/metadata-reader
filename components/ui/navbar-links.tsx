"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpTrayIcon, Bars2Icon } from "@heroicons/react/24/outline";
import { Button } from "./buttons/button";
import ThemeButton from "./buttons/theme-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { useImageContext } from "@/context/image-context";
import { useCleanContext } from "@/context/clean-context";
import { useFileUpload } from "@/hooks/use-file-upload";

const links = [
  { href: "/", label: "Home" },
  { href: "/extract", label: "Extract" },
  { href: "/clean", label: "Clean" },
  { href: "/faq", label: "FAQ" },
];

export function NavLinks() {
  const pathname = usePathname();
  const router = useRouter();
  const { openImage } = useImageContext();
  const { addFiles } = useCleanContext();
  const cleaning = pathname === "/clean";
  const { inputProps, openFileDialog, error } = useFileUpload((files) => {
    if (cleaning) {
      addFiles(files);
    } else {
      openImage(files[0]);
      router.push("/extract");
    }
  }, cleaning);

  return (
    <>
      <nav
        className="hidden h-full items-center gap-8 text-[15px] font-medium tracking-tight min-[861px]:flex lg:gap-10"
        aria-label="Primary"
      >
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className="relative flex h-full items-center text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:bottom-0 aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-vermillion"
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="relative flex items-center justify-end gap-1 min-[861px]:gap-3">
        <ThemeButton />
        <input
          {...inputProps}
          aria-label={cleaning ? "Select files to clean" : "Select image to inspect"}
        />
        <Button
          variant="ink"
          onClick={openFileDialog}
          className="hidden h-[42px] min-[861px]:inline-flex"
        >
          <ArrowUpTrayIcon strokeWidth={1.9} />
          {cleaning ? "Add images" : "Open image"}
        </Button>
        {error && (
          <p
            className="absolute top-full right-0 mt-2 w-52 rounded-xl border bg-card p-3 text-sm text-destructive shadow-md"
            role="alert"
          >
            {error}
          </p>
        )}
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              className="min-[861px]:hidden"
              variant="ghost"
              size="icon"
              aria-label="Navigation menu"
            >
              <Bars2Icon className="size-6!" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={10} className="w-52 rounded-2xl p-2">
            {links.map(({ href, label }) => (
              <DropdownMenuItem key={href} asChild>
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  className="rounded-xl px-4 py-3 text-base font-medium aria-[current=page]:text-primary"
                >
                  {label}
                </Link>
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem
              onSelect={openFileDialog}
              className="gap-2 rounded-xl border-t px-4 py-3 font-medium"
            >
              <ArrowUpTrayIcon />
              {cleaning ? "Add images" : "Open image"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
}
