import { notFound } from "next/navigation";

/* Any address the tour version does not have lands on its own 404 page
   (../not-found.tsx), inside the site's frame. */
export default function Missing() {
  notFound();
}
