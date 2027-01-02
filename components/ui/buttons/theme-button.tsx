"use client";

import {
  CheckIcon,
  ComputerDesktopIcon,
  MoonIcon,
  SunIcon,
} from "@heroicons/react/24/outline";
import { useTheme } from "next-themes";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../dropdown-menu";

const options = [
  { id: "light", icon: SunIcon },
  { id: "dark", icon: MoonIcon },
  { id: "system", icon: ComputerDesktopIcon },
];

export default function ThemeButton() {
  const { theme, setTheme } = useTheme();
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Change theme">
          <SunIcon className="size-5! dark:hidden" strokeWidth={1.75} />
          <MoonIcon className="hidden size-5! dark:block" strokeWidth={1.75} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="min-w-36 rounded-2xl p-1.5"
      >
        {options.map(({ id, icon: Icon }) => (
          <DropdownMenuItem
            key={id}
            onSelect={() => setTheme(id)}
            className="gap-3 rounded-xl px-3 py-2.5 capitalize"
          >
            <Icon /> {id}
            {theme === id && <CheckIcon className="ml-auto" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
