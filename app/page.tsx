import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { SagomakAurora } from "@/components/SagomakAurora";
import { SuiteCards } from "@/components/SuiteCards";

/* The hero on the particle cloud, then the four suites. Each suite card opens
   its own page; the journal and the studio live on /blog and /about. */
export default function Page() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <Nav />
      <SagomakAurora />
      <SuiteCards />
      <Footer contact={false} />
    </main>
  );
}
