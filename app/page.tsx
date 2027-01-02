import type { Metadata } from "next";
import Compatibility from "@/components/home/compatibility";
import Hero from "@/components/home/hero";
import Walkthrough from "@/components/home/walkthrough";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Page() {
  return (
    <main>
      <Hero />
      <Compatibility />
      <Walkthrough />
    </main>
  );
}
