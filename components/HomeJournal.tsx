import Link from "next/link";

import { getLatestPosts } from "@/lib/posts";
import { PostGrid } from "./PostCard";
import { Reveal } from "./Reveal";

/** The three latest posts, under the suites on the home page. */
export function HomeJournal() {
  const posts = getLatestPosts(3);
  if (posts.length === 0) return null;

  return (
    <section
      id="journal"
      aria-labelledby="journal-heading"
      className="section-anchor relative border-t border-rule bg-parchment-dark/40 py-24 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <Reveal>
          <div className="section-rule">
            <div>
              <p className="label-mono mb-1">Writing</p>
              <h2 id="journal-heading" className="section-title">
                Journal
              </h2>
            </div>
          </div>
        </Reveal>

        <div className="pb-1.5 pr-1.5">
          <PostGrid posts={posts} />
        </div>

        <Link href="/blog" className="link-arrow mt-8">
          All posts
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden
          >
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
