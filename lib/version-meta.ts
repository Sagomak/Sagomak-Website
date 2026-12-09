import type { Metadata } from "next";

/* The concept versions are shared by link only: never indexed, and with no
   canonical pointing at pages the public site does not have. */
const HIDDEN: Metadata = { robots: { index: false, follow: false }, alternates: undefined };

export function hidden(m: Metadata): Metadata {
  return { ...m, ...HIDDEN };
}

export function hiddenGen<A extends unknown[]>(gen: (...a: A) => Promise<Metadata>) {
  return async (...a: A) => hidden(await gen(...a));
}
