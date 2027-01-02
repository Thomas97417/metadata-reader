import { Brand } from "@/components/ui/brand";
import { NavLinks } from "@/components/ui/navbar-links";

export default function Navbar() {
  return (
    <header className="relative z-20 border-b bg-background">
      <div className="shell flex h-[4.25rem] items-center justify-between gap-2 min-[861px]:grid min-[861px]:h-20 min-[861px]:grid-cols-[1fr_auto_1fr]">
        <Brand />
        <NavLinks />
      </div>
    </header>
  );
}
