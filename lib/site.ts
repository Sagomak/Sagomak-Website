import type { Metadata } from "next";

/**
 * Single source of truth for the strings that appear in more than one place —
 * the footer, the root metadata, robots.txt, the sitemap and the JSON-LD all
 * read from here rather than each carrying their own copy.
 */

/* www, because that is the host Vercel serves: the bare domain redirects to
   it. Every absolute URL (sitemap, robots.txt, canonical and Open Graph via
   metadataBase, JSON-LD, share links) is built from this, so a sitemap entry
   answers 200 instead of a redirect. */
export const SITE_URL = "https://www.sagomak.com";
/* Sagomak (formerly MyElleLab) lives on sagomak.com. The LinkedIn page still
   uses the MyElleLab handle until it is renamed; swap it here when it moves. */
export const SITE_NAME = "Sagomak";

/** The studio line the footer prints under the wordmark. */
export const STUDIO_DESCRIPTION =
  "We are Sagomak, developing the next generation of human-to-machine interaction software.";

export const LINKEDIN_URL = "https://www.linkedin.com/company/myellelab/";
export const CONTACT_EMAIL = "hello@sagomak.com";

/** The mark the nav renders; also the Organization schema's logo. */
export const LOGO_PATH = "/sagomak-mark.svg";

/**
 * The byline every post carries unless its frontmatter names someone else.
 * Kept here so adding a post does not mean retyping the name, and so a change
 * of byline is one edit rather than one per file.
 */
export const DEFAULT_AUTHOR = "Leonardo Ferhati";

/** The author's personal site — the Person `url` in a post's JSON-LD. */
export const AUTHOR_URL = "https://leonardoferhati.com";

/**
 * The byline photo, a square image under /public. Unset, the byline draws the
 * author's initials in a lavender disc instead, so a post never shows a
 * broken image. Setting it is the one edit that swaps the placeholder out
 * everywhere, e.g. "/author-leonardo.jpg".
 */
export const AUTHOR_AVATAR: string | undefined = undefined;

export const BLOG_NAME = `${SITE_NAME} Journal`;
export const BLOG_DESCRIPTION =
  "Notes from the studio: one series per suite, plus the studio itself.";

/** Absolute URL for a site-relative path. Schema.org and sitemaps both want
    fully-qualified URLs, and a leading-slash path is what the app deals in. */
export function absoluteUrl(path: string) {
  return new URL(path, SITE_URL).toString();
}

/**
 * Whether the blog is fit to be indexed. It was held false until every series
 * had at least one published post, since an empty page indexed as your blog
 * is worse than not being indexed at all. That condition was met on
 * 27 September 2026 and the flag is now true.
 *
 * One constant drives both halves: the blog routes' robots tag (see
 * `blogRobots` below) and their presence in the sitemap (see app/sitemap.ts),
 * so the sitemap can never advertise a URL whose page says "don't index me".
 * If a series is ever emptied again, setting this back to false withdraws
 * both at once.
 */
export const BLOG_INDEXABLE = true;

/**
 * `robots` metadata for the blog routes. `undefined` emits no robots tag at
 * all, which is what an indexable page wants.
 */
export const blogRobots: Metadata["robots"] = BLOG_INDEXABLE
  ? undefined
  : { index: false, follow: false };

/**
 * Where to follow the studio. Only LinkedIn is real today; the others are
 * placeholders until the accounts exist (`todo: true` draws them as such
 * and TODO-CONTENUTI.md lists them). Set `href` and drop `todo` to make
 * one live.
 */
export const SOCIAL_LINKS: { label: string; href: string; todo?: boolean }[] = [
  { label: "LinkedIn", href: LINKEDIN_URL },
  { label: "Instagram", href: "#", todo: true },
  { label: "X", href: "#", todo: true },
  { label: "YouTube", href: "#", todo: true },
  { label: "TikTok", href: "#", todo: true },
];

/** The studio's App Store developer page. Placeholder until it is known. */
export const APP_STORE_DEVELOPER_URL: string | undefined = undefined;

/* Extra addresses for the contact page. Until press@ and support@ are
   confirmed to exist (TODO-CONTENUTI.md), both point at the main inbox so
   no message bounces. */
export const PRESS_EMAIL = CONTACT_EMAIL;
export const SUPPORT_EMAIL = CONTACT_EMAIL;
