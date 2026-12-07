import Link from "next/link";
import type { ReactNode } from "react";
import { CoverImage } from "@/components/blog-cover";
import { MembersOnlyGate } from "@/components/members-only";
import { PostCarousel } from "@/components/post-carousel";
import { ButtonLink, Container, revealDelay, SectionFooterAction, SectionHeading } from "@/components/ui";
import type { BlogPostSummary } from "@/lib/blog-catalog";
import { cn } from "@/lib/utils";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

const href = (post: BlogPostSummary) => `/resources/${post.slug}`;

/** A locked piece's links open the members-only dialog. */
function Gate({ post, children }: { post: BlogPostSummary; children: ReactNode }) {
  if (!post.locked) return children;
  return (
    <MembersOnlyGate title={post.title} portalPath={post.portalPath} cover={post.cover} coverIsRemote={post.coverIsRemote}>
      {children}
    </MembersOnlyGate>
  );
}

/** Author, and date when known. Nothing for a piece with neither. */
export function Byline({ post }: { post: BlogPostSummary }) {
  if (!post.authorName && !post.publishedAt) return null;
  return (
    <p className="text-sm font-medium text-ink/65">
      {post.authorName ? <span className="text-ink">By {post.authorName}</span> : null}
      {post.publishedAt ? (
        <>
          {post.authorName ? (
            <span aria-hidden className="mx-2 text-ink/30">
              /
            </span>
          ) : null}
          <time dateTime={new Date(post.publishedAt).toISOString()}>{dateFormat.format(post.publishedAt)}</time>
        </>
      ) : null}
    </p>
  );
}

function Cover({ post, sizes, className }: { post: BlogPostSummary; sizes: string; className: string }) {
  return (
    <Gate post={post}>
      <Link href={href(post)} tabIndex={-1} aria-hidden className={cn("group relative block overflow-hidden bg-night-2", className)}>
        {post.cover ? (
          <CoverImage
            cover={post.cover}
            remote={post.coverIsRemote}
            alt=""
            sizes={sizes}
            className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : null}
      </Link>
    </Gate>
  );
}

function TitleLink({ post }: { post: BlogPostSummary }) {
  return (
    <Gate post={post}>
      <Link href={href(post)} className="hover:underline hover:underline-offset-4">
        {post.title}
      </Link>
    </Gate>
  );
}

/** A lone article, set wide: large cover beside the title. */
function ArticleSpotlight({ post }: { post: BlogPostSummary }) {
  return (
    <article data-reveal className="grid gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-center md:gap-10 lg:gap-14">
      <Cover post={post} sizes="(min-width: 1280px) 700px, (min-width: 768px) 55vw, 100vw" className="aspect-[4/3] rounded-[22px]" />
      <div className="min-w-0">
        <h3 className="text-[1.75rem] leading-[1.1] font-extrabold tracking-[-0.035em] text-balance text-ink sm:text-4xl">
          <TitleLink post={post} />
        </h3>
        <div className="mt-5 empty:hidden">
          <Byline post={post} />
        </div>
        <p className="mt-4 text-[15px] leading-7 text-ink/75">{post.summary}</p>
        <div className="mt-8">
          <Gate post={post}>
            <ButtonLink href={href(post)}>
              Read article<span className="sr-only">: {post.title}</span>
            </ButtonLink>
          </Gate>
        </div>
      </div>
    </article>
  );
}

function PostCard({ post }: { post: BlogPostSummary }) {
  return (
    <article>
      <Cover post={post} sizes="(min-width: 1024px) 400px, (min-width: 640px) 48vw, 100vw" className="aspect-[4/3] rounded-[22px]" />
      <h3 className="mt-5 text-2xl leading-tight font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
        <TitleLink post={post} />
      </h3>
      <div className="mt-3 empty:hidden">
        <Byline post={post} />
      </div>
      <p className="mt-3 line-clamp-3 text-[15px] leading-7 text-ink/75">{post.summary}</p>
    </article>
  );
}

/**
 * Large covers with the title, byline and summary beneath. Articles and blogs share it.
 * With `carousel`, phones see one card at a time instead of the whole list.
 */
function CardGrid({
  label,
  noun,
  posts,
  carousel,
}: {
  label: string;
  noun: string;
  posts: readonly BlogPostSummary[];
  carousel: boolean;
}) {
  if (carousel) {
    return <PostCarousel label={label} noun={noun} items={posts.map((post) => ({ key: post.slug, card: <PostCard post={post} /> }))} />;
  }
  return (
    <ul aria-label={label} className="grid gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post, index) => (
        <li key={post.slug} data-reveal style={revealDelay(index % 3)} className="min-w-0">
          <PostCard post={post} />
        </li>
      ))}
    </ul>
  );
}

type PostListProps = { posts: readonly BlogPostSummary[]; carousel?: boolean };

/** A lone article is set wide as a spotlight. Any more become cards. */
export function ArticleGrid({ posts, carousel = false }: PostListProps) {
  if (posts.length === 1) return <ArticleSpotlight post={posts[0]} />;
  return <CardGrid label="Articles" noun="article" posts={posts} carousel={carousel} />;
}

export function BlogGrid({ posts, carousel = false }: PostListProps) {
  return <CardGrid label="Blogs" noun="blog" posts={posts} carousel={carousel} />;
}

const GROUPS = [
  { kind: "article", id: "articles", title: "Articles", more: "All articles", List: ArticleGrid, carousel: true },
  { kind: "blog", id: "blogs", title: "Blogs", more: "All blogs", List: BlogGrid, carousel: true },
] as const;

/**
 * Articles, then blogs, each under its own title. A kind with nothing published is left out.
 * With `limit`, each block shows that many and links to the rest on `/resources`.
 */
export function PostSections({ posts, limit, className }: { posts: readonly BlogPostSummary[]; limit?: number; className?: string }) {
  return GROUPS.map(({ kind, id, title, more, List, carousel }) => {
    const matching = posts.filter((post) => post.kind === kind);
    if (!matching.length) return null;
    const moreLink = limit ? (
      <ButtonLink href={`/resources#${id}`} tone="accent">
        {more}
      </ButtonLink>
    ) : null;
    return (
      <section key={kind} id={id} aria-labelledby={`${id}-title`} className={cn("relative scroll-mt-24", className)}>
        <Container>
          <SectionHeading
            id={`${id}-title`}
            title={title}
            reveal={false}
            action={moreLink}
          />
          <div className="mt-10">
            <List posts={matching.slice(0, limit)} carousel={Boolean(limit) && carousel} />
          </div>
          {moreLink ? <SectionFooterAction>{moreLink}</SectionFooterAction> : null}
        </Container>
      </section>
    );
  });
}
