import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleHero } from "@/components/article-hero";
import { MarkdownBody, markdownHeadings } from "@/components/markdown-body";
import { MembersOnlyArrival } from "@/components/members-only";
import { ResourcesIndex } from "@/components/resources-index";
import { ClosingCta } from "@/components/sections";
import { PhotoHero, Section } from "@/components/ui";
import { getPublishedBlogArticle, getPublishedBlogSlugs, getPublishedBlogSummaries } from "@/lib/blog-catalog";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/metadata";
import { ORGANIZATION_ID, SITE_ORIGIN } from "@/lib/site";
import { cn } from "@/lib/utils";

type Params = { slug: string };

/**
 * Posts are created and withdrawn in the member portal, so this route cannot be limited to a
 * build-time slug list. `dynamicParams` stays at its default so a slug published after the build
 * resolves, and the route reads the current article per request rather than a cached copy. The
 * build still pre-lists today's published slugs through `generateStaticParams`.
 */
export const dynamic = "force-dynamic";

export async function generateStaticParams(): Promise<Params[]> {
  // Only a pre-list: an unreachable backend at build time must not fail the build, because
  // every slug still resolves per request.
  const slugs = await getPublishedBlogSlugs().catch(() => []);
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const post = await getPublishedBlogArticle((await params).slug);
  if (!post) return {};
  const metadata = pageMetadata({
    title: post.title,
    description: post.summary,
    path: `/resources/${post.slug}`,
    image: post.cover ? { src: post.cover.src, alt: post.cover.alt || post.title } : undefined,
    type: "article",
    publishedTime: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
    authors: post.authorName ? [post.authorName] : undefined,
    tags: post.tags,
  });
  // A locked address keeps its share card but shows the list, which is not worth indexing twice.
  return post.locked ? { ...metadata, robots: { index: false } } : metadata;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const post = await getPublishedBlogArticle((await params).slug);
  if (!post) notFound();
  if (post.locked) {
    return (
      <>
        <ResourcesIndex posts={await getPublishedBlogSummaries()} />
        <MembersOnlyArrival title={post.title} portalPath={post.portalPath} cover={post.cover} coverIsRemote={post.coverIsRemote} />
      </>
    );
  }

  const path = `/resources/${post.slug}`;
  const contents = markdownHeadings(post.bodyMd);
  const isArticle = post.kind === "article";
  const kindName = isArticle ? "Article" : "Blog post";
  const hasByline = Boolean(post.authorName || post.publishedAt);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": isArticle ? "Article" : "BlogPosting",
    headline: post.title,
    description: post.summary,
    // Absolute already when the cover came from the portal; site-relative when it is ours.
    ...(post.cover ? { image: [new URL(post.cover.src, SITE_ORIGIN).toString()] } : {}),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_ORIGIN}${path}`,
    },
    author: post.authorName ? { "@type": "Person", name: post.authorName } : { "@id": ORGANIZATION_ID },
    publisher: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: "IHSAAN",
      url: SITE_ORIGIN,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_ORIGIN}/media/blue-logo.webp`,
      },
    },
    ...(post.publishedAt ? { datePublished: new Date(post.publishedAt).toISOString() } : {}),
    inLanguage: "en-GB",
    keywords: post.tags.join(", "),
  };
  const breadcrumb = breadcrumbJsonLd(SITE_ORIGIN, [
    { name: "Resources", path: "/resources" },
    { name: post.title, path },
  ]);

  return (
    <>
      {post.cover ? (
        <ArticleHero cover={post.cover} remote={post.coverIsRemote} title={post.title} intro={post.summary} />
      ) : (
        <PhotoHero image="/media/faithful-talent-hd.webp" title={post.title} intro={post.summary} />
      )}

      <div className="page-flow">
        <Section labelledBy="article-body-title">
          <h2 id="article-body-title" className="sr-only">
            {kindName}
          </h2>
          <article className="mx-auto max-w-3xl lg:max-w-5xl">
            <div className="lg:grid lg:grid-cols-[14rem_minmax(0,48rem)] lg:items-start lg:gap-x-12 xl:grid-cols-[15rem_minmax(0,48rem)] xl:gap-x-16">
              {hasByline ? (
                <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-ink/65 lg:col-start-2">
                  {post.authorName ? (
                    <div>
                      <dt className="sr-only">Author</dt>
                      <dd className="font-medium text-ink">By {post.authorName}</dd>
                    </div>
                  ) : null}
                  {post.publishedAt ? (
                    <div>
                      <dt className="sr-only">Published</dt>
                      <dd>
                        <time dateTime={new Date(post.publishedAt).toISOString()}>
                          {dateFormat.format(post.publishedAt)}
                        </time>
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}

              {contents.length > 0 ? (
                <nav
                  aria-label={`${kindName} sections`}
                  className={cn(
                    "lg:col-start-1 lg:row-span-2 lg:mt-0 lg:border-t-0 lg:pt-0 lg:sticky lg:top-24 lg:self-start",
                    hasByline && "mt-12 border-t border-ink/10 pt-8",
                  )}
                >
                  <p className="text-sm font-medium text-ink">In this {kindName.toLowerCase()}</p>
                  <ol className="mt-4 space-y-2.5 text-sm text-ink/80">
                    {contents.map((section, index) => (
                      <li key={section.id}>
                        <a href={`#${section.id}`} className="font-medium hover:text-ink hover:underline">
                          <span className="mr-2 text-ink/65">{String(index + 1).padStart(2, "0")}</span>
                          {section.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}

              <div className="lg:col-start-2">
                {/* The rule parts the body from whatever sits above it, which on large screens is only the byline. */}
                <div
                  className={cn(
                    (hasByline || contents.length > 0) && "mt-4 border-t border-ink/10 pt-10",
                    hasByline ? "lg:mt-12" : "lg:mt-0 lg:border-t-0 lg:pt-0",
                  )}
                >
                  <MarkdownBody source={post.bodyMd} />
                </div>

                {post.authorName ? (
                  <aside className="mt-12 border-t border-ink/10 pt-10">
                    <p className="text-sm text-ink/65">Author</p>
                    <p className="mt-3 text-2xl leading-tight font-medium tracking-[-0.03em] text-ink sm:text-3xl">
                      {post.authorName}
                    </p>
                  </aside>
                ) : null}

                <p className="mt-10 text-[13px] leading-6 text-ink/65">
                  <Link href="/resources" className="font-medium text-ink underline underline-offset-4">
                    Back to all writing
                  </Link>
                </p>
              </div>
            </div>
          </article>
        </Section>
      </div>

      <ClosingCta title="Take your next career step" />

      {[jsonLd, breadcrumb].map((data) => (
        <script
          key={data["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
        />
      ))}
    </>
  );
}
