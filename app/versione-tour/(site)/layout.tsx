import { Nav } from "@/components/Nav";

/* The tour version's frame. Kept out of the root layout on purpose: the
   root (../layout.tsx) only holds the shared <html>, and interactive
   pieces placed straight in a root layout made React reject the page the
   server sent on a first visit and draw it again. */
export default function TourFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="pt-16 outline-none">
        {children}
      </main>
    </>
  );
}
