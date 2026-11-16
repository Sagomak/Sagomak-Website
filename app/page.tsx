import { SagomakAurora } from "@/components/SagomakAurora";
import { Nav } from "@/components/Nav";

/* The home route establishes the studio point of view. Product detail lives
   one clear step below at /suites. */
export default function Page() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <Nav />
      <SagomakAurora />
    </main>
  );
}
