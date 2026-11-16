import { About } from "@/components/About";
import { Footer } from "@/components/Footer";
import { HomeJournal } from "@/components/HomeJournal";
import { Nav } from "@/components/Nav";
import { SagomakAurora } from "@/components/SagomakAurora";
import { Suites } from "@/components/Suites";

/* One long page, structured like version 1 of leonardoferhati.com: the hero
   on the particle cloud, then the work, the writing and the studio, each
   under a mono label and a hairline rule. The deeper pages (/suites, /blog,
   /about) still stand on their own. */
export default function Page() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <Nav />
      <SagomakAurora />
      <Suites />
      <HomeJournal />
      <About />
      <Footer />
    </main>
  );
}
