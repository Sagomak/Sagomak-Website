import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/JsonLd";
import { MdxContent } from "@/components/mdx/MdxContent";
import { PostGrid } from "@/components/PostCard";
import { PostHeader } from "@/components/PostHeader";
import { SeriesNav } from "@/components/PostNav";
import { PostShare } from "@/components/PostShare";
import { RelatedApp } from "@/components/RelatedApp";
import { TextPage } from "@/components/TextPage";
import {
  getPost,
  getPosts,
  getPostsElsewhere,
  getSeriesNeighbours,
} from "@/lib/posts";
import { blogPostingSchema } from "@/lib/schema";
import { absoluteUrl, blogRobots } from "@/lib/site";

type Params = { series: string; slug: string };

/* In production this lists published posts only, so a draft has no route at
   all and dynamicParams: false turns its URL into a 404. In dev getPosts()
   includes drafts, which is what makes a draft previewable. */
export function generateStaticParams(): Params[] {
  return getPosts().map((post) => ({
    series: post.seriesSlug,
    slug: post.slug,
  }));
}

export const dynamicParams = false;

/** At least this many posts elsewhere, or the section is not worth showing. */
const ELSEWHERE_MIN = 2;
const ELSEWHERE_MAX = 3;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { series, slug } = await params;
  const post = getPost(series, slug);
  if (!post) return {};

  /* No `images` here on purpose. opengraph-image.tsx in this folder generates
     a proper 1200x630 for the post, and Next wires it into og:image,
     og:image:width/height/alt and twitter:image. Setting images here would
     override that with the raw 16:9 cover, which is the shape the platforms
     trim unpredictably. */
  return {
    title: `${post.title} | ${post.series.name}`,
    description: post.description,
    robots: blogRobots,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: absoluteUrl(post.href),
      publishedTime: post.date,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { series, slug } = await params;
  const post = getPost(series, slug);
  if (!post) notFound();

  const { previous, next } = getSeriesNeighbours(post);
  const elsewhere = getPostsElsewhere(post, ELSEWHERE_MAX);

  return (
    <TextPage
      header={<PostHeader post={post} />}
      contact={false}
      wide={
        elsewhere.length >= ELSEWHERE_MIN ? (
          <section aria-labelledby="elsewhere" className="mt-20">
            <h2
              id="elsewhere"
              className="font-sans text-[11px] font-medium tracking-eyebrow text-muted"
            >
              Read more
            </h2>
            <div className="mt-6">
              <PostGrid posts={elsewhere} />
            </div>
          </section>
        ) : null
      }
    >
      <JsonLd data={blogPostingSchema(post)} />

      {post.cover && (
        <Image
          src={post.cover}
          alt={post.coverAlt ?? ""}
          width={1280}
          height={720}
          priority
          className="w-full rounded-2xl border border-rule object-cover"
        />
      )}

      <MdxContent source={post.body} />

      {/* Closing matter. The hairline is the only separator: the share
          controls and the app line are asides, not new sections. */}
      <div className="hairline mt-14" />

      {/* The canonical URL, not window.location, so a preview deployment
          cannot leak its host into a shared link. */}
      <PostShare title={post.title} url={absoluteUrl(post.href)} />

      {post.relatedApp && post.relatedPitch && (
        <RelatedApp product={post.relatedApp} pitch={post.relatedPitch} />
      )}

      <SeriesNav previous={previous} next={next} />
    </TextPage>
  );
}
