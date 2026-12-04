import type { Metadata } from "next";
import { ResourcesIndex } from "@/components/resources-index";
import { getPublishedBlogSummaries } from "@/lib/blog-catalog";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Resources",
  description:
    "Articles and blogs from the IHSAAN community for Muslim students building faith-conscious careers across the UK and Ireland.",
  path: "/resources",
  socialDescription: "Articles and blogs from the IHSAAN community.",
});

// Published posts change in the member portal, so each request reads the current catalogue
// rather than freezing it at build time. That is what lets a newly published slug appear and an
// unpublished one disappear without a redeploy.
export const dynamic = "force-dynamic";

export default async function ResourcesPage() {
  return <ResourcesIndex posts={await getPublishedBlogSummaries()} />;
}
