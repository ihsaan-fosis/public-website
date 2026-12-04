import type { Metadata } from "next";
import { PostSections } from "@/components/blog-posts";
import { ClosingCta } from "@/components/sections";
import { PhotoHero, Section, SectionHeading } from "@/components/ui";
import { getPublishedBlogSummaries } from "@/lib/blog-catalog";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Resources",
  description:
    "Articles and blogs from the IHSAAN community for Muslim students building faith-conscious careers across the UK and Ireland.",
  path: "/blog",
  socialDescription: "Articles and blogs from the IHSAAN community.",
});

// Published posts change in the member portal, so each request reads the current catalogue
// rather than freezing it at build time. That is what lets a newly published slug appear and an
// unpublished one disappear without a redeploy.
export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await getPublishedBlogSummaries();

  return (
    <>
      <PhotoHero
        image="/media/gallery/students-collaborating.webp"
        title="Resources."
        intro="Articles and blogs from the IHSAAN community for Muslim students building faith-conscious careers."
      />

      <div className="page-flow">
        {posts.length ? (
          <PostSections posts={posts} />
        ) : (
          <Section labelledBy="posts-title">
            <SectionHeading id="posts-title" title="Latest writing" />
            <p className="mt-10 max-w-xl text-[15px] leading-7 text-ink/75">
              Nothing is published yet. New writing appears here as soon as it goes live.
            </p>
          </Section>
        )}
      </div>

      <ClosingCta title="Put your reading into practice." />
    </>
  );
}
