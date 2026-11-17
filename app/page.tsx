import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { SagomakAurora } from "@/components/SagomakAurora";

/* The hero on the particle cloud, then the footer. The suites live on
   /suites, the journal on /blog and the studio on /about. */
export default function Page() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <Nav />
      <SagomakAurora />
      <Footer contact={false} />
    </main>
  );
}
