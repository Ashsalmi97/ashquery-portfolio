import { Deploy } from "@/components/deploy/Deploy";
import { Footer } from "@/components/footer/Footer";
import { Hero } from "@/components/hero/Hero";
import { Navbar } from "@/components/nav/Navbar";
import { Process } from "@/components/process/Process";
import { AboutSandbox } from "@/components/sandbox/AboutSandbox";
import { Skills } from "@/components/skills/Skills";
import { Experience } from "@/components/work/Experience";
import { Work } from "@/components/work/Work";

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main">
        <Hero />
        <Process />
        <Work />
        <Experience />
        <Skills />
        <Deploy />
        <AboutSandbox />
      </main>
      <Footer />
    </>
  );
}
