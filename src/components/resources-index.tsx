import { PostSections } from "@/components/blog-posts";
import { ClosingCta } from "@/components/sections";
import { PhotoHero, Section, SectionHeading } from "@/components/ui";
import type { BlogPostSummary } from "@/lib/blog-catalog";

export function ResourcesIndex({ posts }: { posts: readonly BlogPostSummary[] }) {
  return (
    <>
      <PhotoHero
        image="/media/gallery/students-collaborating.webp"
        title="Resources"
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

      <ClosingCta title="Put your reading into practice" />
    </>
  );
}
