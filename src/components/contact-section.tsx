import { ContactForm } from "@/components/contact-form";
import { revealDelay, Section, SectionTitle } from "@/components/ui";
import { cn } from "@/lib/utils";

/** The title beside the contact form, shared by the contact and home pages. */
export function ContactSection({
  id,
  title = "Start a conversation",
  defaultQueryType,
  stickyTitle = false,
  className,
}: {
  id?: string;
  title?: string;
  defaultQueryType?: string;
  /** Keeps the title in view beside the form on large screens. */
  stickyTitle?: boolean;
  className?: string;
}) {
  return (
    <Section id={id} labelledBy="conversation-title" className={className}>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div data-reveal className={cn(stickyTitle && "lg:sticky lg:top-24 lg:self-start")}>
          <SectionTitle id="conversation-title">{title}</SectionTitle>
        </div>
        <div data-reveal style={revealDelay(1)}>
          <ContactForm defaultQueryType={defaultQueryType} />
        </div>
      </div>
    </Section>
  );
}
