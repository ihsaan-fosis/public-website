"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { CoverImage } from "@/components/blog-cover";
import { ButtonLink } from "@/components/ui";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { memberPortalArticleUrls } from "@/content/site";
import type { BlogPostSummary } from "@/lib/blog-catalog";

type Article = Pick<BlogPostSummary, "title" | "portalPath" | "cover" | "coverIsRemote">;

const FALLBACK_COVER = { src: "/media/gallery/students-collaborating.webp", alt: "" };

/** One step of the dialog's entrance, after the frame itself has landed. */
const rise = "animate-rise motion-reduce:animate-none";

/** A photo frame, like the page heroes: the article's cover dissolving into the night shade. */
function MembersOnlyDialog({
  title,
  portalPath,
  cover,
  coverIsRemote,
  open,
  onClose,
  returnFocus,
}: Article & { open: boolean; onClose: () => void; returnFocus?: () => void }) {
  const { signUp, signIn } = memberPortalArticleUrls(portalPath);
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent
        className="max-w-lg! overflow-x-hidden overflow-y-auto rounded-[28px]! bg-night! text-cream! shadow-2xl! ring-cream/15! [&_[data-slot=dialog-close]]:bg-night/70 [&_[data-slot=dialog-close]]:text-cream [&_[data-slot=dialog-close]]:backdrop-blur-md [&_[data-slot=dialog-close]:hover]:bg-night"
        overlayClassName="bg-night/75! backdrop-blur-md"
        onCloseAutoFocus={(event) => {
          if (!returnFocus) return;
          event.preventDefault();
          returnFocus();
        }}
      >
        <div className="relative aspect-[3/2] shrink-0 overflow-hidden rounded-t-[28px] [mask-image:linear-gradient(180deg,#000_50%,rgba(0,0,0,0.3)_78%,transparent_98%)]">
          <div className="absolute inset-0 animate-kenburns [animation-duration:1.8s] motion-reduce:animate-none">
            <CoverImage
              cover={cover ?? FALLBACK_COVER}
              remote={cover ? coverIsRemote : false}
              alt=""
              sizes="(min-width: 640px) 512px, 100vw"
              eager
              className="object-cover"
            />
          </div>
        </div>
        <div className="relative -mt-8 px-6 pb-6 sm:px-8 sm:pb-8">
          <DialogTitle className={`text-[2.5rem]! leading-[1.05]! font-extrabold! tracking-[-0.035em]! sm:text-5xl! ${rise} [animation-delay:120ms]`}>
            Members only<span className="text-ihsaan-lavender">.</span>
          </DialogTitle>
          <DialogDescription className={`mt-4 text-cream/75! ${rise} [animation-delay:200ms]`}>
            <strong className="font-semibold text-cream">{title}</strong> is locked to IHSAAN members. Sign up or sign in to the
            member portal to read it.
          </DialogDescription>
          {/* Sign up is the main action: on the right in a row, on top when stacked. */}
          <div className={`mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:[&>a]:flex-1 ${rise} [animation-delay:280ms]`}>
            <ButtonLink href={signIn} external tone="light-outline">
              Sign in
            </ButtonLink>
            <ButtonLink href={signUp} external tone="white">
              Sign up
            </ButtonLink>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Wraps links to a locked article, so following one opens the dialog instead. */
export function MembersOnlyGate({ children, ...article }: Article & { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  function intercept(event: MouseEvent) {
    // A new tab or window still follows the link, and arrives at the same dialog.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    opener.current = (event.target as HTMLElement).closest("a");
    setOpen(true);
  }

  // The dialog sits outside the wrapper: React bubbles portal clicks, and its links must work.
  return (
    <>
      <span className="contents" onClickCapture={intercept}>
        {children}
      </span>
      <MembersOnlyDialog {...article} open={open} onClose={() => setOpen(false)} returnFocus={() => opener.current?.focus()} />
    </>
  );
}

/** For a visit straight to a locked article's address. Closing leaves the visitor on the list. */
export function MembersOnlyArrival(article: Article) {
  const router = useRouter();
  const [open, setOpen] = useState(true);
  return (
    <MembersOnlyDialog
      {...article}
      open={open}
      onClose={() => {
        setOpen(false);
        router.replace("/resources", { scroll: false });
      }}
    />
  );
}
