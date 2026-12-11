import Image from "next/image";
import { HandNote } from "@/components/sketch/Hand";
import Link from "@/components/VLink";

import { formatPostDate, type Post } from "@/lib/posts";

/**
 * One post, on the series pages and the /blog index.
 *
 * White surface, the cards' existing radius, and the shared hard edge
 * (`card-edge` in globals.css): 2px ink border, solid 5px offset shadow.
 * In the tour version's sketch look it becomes a sticky note instead
 * (`data-sketch="note"`).
 *
 * A post with no cover renders without the image area rather than with a
 * placeholder; `items-stretch` on the grid plus `h-full` on the card keeps a
 * covered and an uncovered card the same height side by side.
 */
export function PostCard({ post }: { post: Post }) {
  return (
    <Link
      href={post.href}
      data-sketch="note"
      className="group relative flex h-full flex-col card-edge rounded-[14px] bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      {post.cover && (
        <div className="post-cover relative m-1.5 mb-0 aspect-video sm:m-2 sm:mb-0 overflow-hidden rounded-[10px] bg-canvas">
          <Image
            src={post.cover}
            alt={post.coverAlt ?? ""}
            fill
            sizes="(min-width: 1024px) 380px, 50vw"
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        </div>
      )}

      <div className="flex flex-grow flex-col p-3 pb-7 sm:p-5 sm:pb-7">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          {/* Not uppercased: the series names are camelCase brand names, and
              "SAGOMAK" loses the shape of the wordmark. Letter-spacing and
              size are unchanged. */}
          <span className="truncate font-mono text-[11px] font-medium text-amber-deep sm:text-xs">
            {post.series.name}
          </span>
          <time
            dateTime={post.date}
            className="shrink-0 font-mono text-[11px] text-muted sm:text-xs"
          >
            {formatPostDate(post.date)}
          </time>
        </div>

        <h3 className="mt-2 line-clamp-3 font-serif text-base sm:mt-3 sm:line-clamp-2 sm:text-xl font-semibold leading-snug tracking-wordmark text-ink">
          {post.title}
        </h3>

        {/* Text stays top-aligned; the column below it absorbs the slack. A
            covered and an uncovered card in the same row end up the same
            height via items-stretch + h-full + flex-grow above, and pinning
            the description to the bottom instead would only move the gap
            somewhere uglier. */}
        <p className="mt-1.5 line-clamp-3 font-sans text-[13px] leading-snug text-muted sm:mt-2 sm:text-sm sm:leading-relaxed">
          {post.description}
        </p>
      </div>
      <HandNote arrow className="absolute -top-8 right-4 hidden rotate-[-3deg] sm:inline-flex">
        read it
      </HandNote>
    </Link>
  );
}

/** The card grid, shared by the series pages and the /blog index. */
export function PostGrid({ posts }: { posts: Post[] }) {
  return (
    <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-5 lg:grid-cols-3 sheet-grid-3">
      {posts.map((post) => (
        <PostCard key={post.href} post={post} />
      ))}
    </div>
  );
}
