import { Nav } from "@/components/Nav";
import { SketchLayer } from "@/components/sketch/SketchLayer";
import { SiteFooter } from "@/components/tour/SiteFooter";
import { TourProvider } from "@/components/tour/TourProvider";

/* The tour version's frame. Kept out of the root layout on purpose: the
   root (../layout.tsx) only holds the shared <html>, and interactive
   pieces placed straight in a root layout made React reject the page the
   server sent on a first visit and draw it again.

   Each page brings its own <main> (and the skip link's #main target), so
   the frame is a plain wrapper: nav, page, footer. */
export default function TourFrame({ children }: { children: React.ReactNode }) {
  return (
    /* The swarm wraps every page of this version, so it carries on from
       one page to the next. */
    <TourProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[80] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-canvas"
      >
        Skip to content
      </a>
      <Nav />
      <div className="relative">{children}</div>
      <SiteFooter />
      <SketchLayer />
    </TourProvider>
  );
}
