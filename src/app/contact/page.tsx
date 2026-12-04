import type { Metadata } from "next";
import { ContactSection } from "@/components/contact-section";
import { ClosingCta } from "@/components/sections";
import { PhotoHero } from "@/components/ui";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact IHSAAN about student programmes, mentoring, volunteering and partnerships across the UK and Ireland.",
  path: "/contact",
  socialDescription: "Get in touch with IHSAAN about programmes, mentoring, volunteering and partnerships.",
});

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string | string[] }>;
}) {
  const params = await searchParams;
  const topic = typeof params.topic === "string" ? params.topic : undefined;

  return (
    <>
      <PhotoHero
        image="/media/gallery/manchester-foyer.webp"
        title={"We would love\nto hear from you."}
        intro="Ask us about programmes, mentoring, volunteering and partnerships across the UK and Ireland."
      />

      <div className="page-flow">
        <ContactSection defaultQueryType={topic} />
      </div>

      <ClosingCta title="Find your place at IHSAAN." />
    </>
  );
}
