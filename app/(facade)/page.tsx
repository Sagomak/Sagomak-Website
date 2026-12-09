import { Nav } from "@/components/facade/Nav";
import { SagomakAurora } from "@/components/facade/SagomakAurora";

/* The holding page for sagomak.com: the particle cloud and the studio line.
   The full site (suites, journal, about) lives on the sagomak branch. */
export default function Page() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <Nav />
      <SagomakAurora />
    </main>
  );
}
