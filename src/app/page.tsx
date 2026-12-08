import { About } from "@/components/sections/about";
import { Closing } from "@/components/sections/closing";
import { GitHubSection } from "@/components/sections/github";
import { Hero } from "@/components/sections/hero";
import { Work } from "@/components/sections/work";

export default function Home() {
  return (
    <>
      <Hero />
      <Work />
      <GitHubSection />
      <About />
      <Closing />
    </>
  );
}
