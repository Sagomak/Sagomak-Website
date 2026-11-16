import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { ProductCard } from "@/components/ProductCard";
import { findSuite, suitePath, suites } from "@/lib/products";
import { PostGrid } from "@/components/PostCard";
import { getPostsInSeries } from "@/lib/posts";

type Params = { suite: string };

/* One page per suite, generated from lib/products.ts. dynamicParams is off so
   a slug that no longer exists 404s instead of rendering an empty page. */
export function generateStaticParams(): Params[] {
  return suites.map((suite) => ({ suite: suite.id }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { suite } = await params;
  const found = findSuite(suite);
  if (!found) return {};

  return {
    title: `${found.name} | Sagomak`,
    description: `${found.description} The ${found.name} suite by Sagomak.`,
    alternates: { canonical: suitePath(found) },
  };
}

export default async function SuitePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { suite } = await params;
  const found = findSuite(suite);
  if (!found) notFound();

  const index = suites.indexOf(found);
  /* The suite's three latest posts; its blog series shares the suite's slug. */
  const posts = getPostsInSeries(found.id).slice(0, 3);

  return (
    <main className="relative z-10">
      <Nav />
      <div id="main" tabIndex={-1} className="outline-none" />
      <section className="pt-[var(--nav-h)]">
        <div className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-24">
          <Link href="/suites" className="link-arrow">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
              <path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            All suites
          </Link>

          <div className="section-rule mt-8">
            <div>
              <p className="label-mono mb-1">
                Suite {String(index + 1).padStart(2, "0")} / {String(suites.length).padStart(2, "0")}
              </p>
              <h1 className="section-title">{found.name}</h1>
            </div>
          </div>
          <p className="-mt-6 mb-12 max-w-2xl text-lg leading-relaxed text-muted">
            {found.description}
          </p>

          {/* pb/pr leave room for the cards' 6px hard shadow */}
          <div className="grid grid-cols-1 items-stretch gap-6 pb-1.5 pr-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {found.products.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>

          {posts.length > 0 && (
            <div className="mt-20">
              <div className="section-rule">
                <div>
                  <p className="label-mono mb-1">Writing</p>
                  <h2 className="section-title">From the {found.name} journal</h2>
                </div>
              </div>
              {/* pb/pr leave room for the cards' 6px hard shadow */}
              <div className="pb-1.5 pr-1.5">
                <PostGrid posts={posts} />
              </div>
            </div>
          )}
        </div>
      </section>
      <Footer contact={false} />
    </main>
  );
}
