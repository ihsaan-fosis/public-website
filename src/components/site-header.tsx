"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { GET_INVOLVED, MEMBER_PORTAL, NAV_LINKS, type NavItem } from "@/content/site";
import { cn } from "@/lib/utils";
import { ButtonLink } from "./ui";

function isActive(pathname: string, href: string) {
  return !href.includes("#") && (pathname === href || pathname.startsWith(`${href}/`));
}

function itemIsActive(pathname: string, item: NavItem) {
  if (isActive(pathname, item.href)) return true;
  return item.children?.some((child) => isActive(pathname, child.href)) ?? false;
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <>
      <img src="/media/blue-logo.webp" alt="IHSAAN" width={900} height={188} className={cn("dark:hidden", className)} />
      <img
        src="/media/white-logo.webp"
        alt="IHSAAN"
        width={700}
        height={152}
        className={cn("hidden dark:block", className)}
      />
    </>
  );
}

/** One type style for the desktop bar and its dropdowns. */
const navTextClass = "text-sm font-semibold tracking-[0.08em] whitespace-nowrap uppercase";

const navLinkClass = cn("relative rounded-xl px-2.5 py-2 transition-colors", navTextClass);

/** `open` lives in the header so opening one dropdown closes the other instead of stacking them. */
function DesktopNavItem({
  item,
  pathname,
  open,
  setOpen,
}: {
  item: NavItem;
  pathname: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const children = item.children;
  const active = itemIsActive(pathname, item);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  if (!children?.length) {
    return (
      <Link
        href={item.href}
        scroll={false}
        aria-current={active ? "page" : undefined}
        className={cn(navLinkClass, active ? "bg-ink/10 text-ink" : "text-ink/70 hover:bg-ink/5 hover:text-ink")}
      >
        {item.label}
      </Link>
    );
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setOpen(false);
      }}
    >
      <div
        className={cn(
          navLinkClass,
          "inline-flex items-center gap-0.5",
          active || open ? "bg-ink/10 text-ink" : "text-ink/70 hover:bg-ink/5 hover:text-ink",
        )}
      >
        <Link
          href={item.href}
          scroll={false}
          aria-current={isActive(pathname, item.href) ? "page" : undefined}
          className="px-1"
        >
          {item.label}
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="menu"
          aria-controls={menuId}
          aria-label={`${item.label} menu`}
          // A 24px target, with the extra 3px each side taken back by the margin so the row keeps its spacing.
          className="-m-[3px] rounded-lg p-[7px] hover:bg-ink/10"
          onClick={() => setOpen(!open)}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className={cn("transition-transform", open && "rotate-180")}>
            <path d="M2 3.5L5 6.5L8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div
        id={menuId}
        role="menu"
        aria-label={item.label}
        hidden={!open}
        className={cn(
          "absolute top-full left-0 z-50 min-w-[15rem] pt-2",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <ul className="rounded-2xl bg-page p-2 ring-1 ring-ink/10">
          {children.map((child) => {
            const childActive = isActive(pathname, child.href);
            return (
              <li key={`${child.href}-${child.label}`} role="none">
                <Link
                  role="menuitem"
                  href={child.href}
                  scroll={false}
                  aria-current={childActive ? "page" : undefined}
                  className={cn(
                    "block rounded-xl px-3.5 py-2.5 transition-colors",
                    navTextClass,
                    childActive ? "bg-ink/10 text-ink" : "text-ink/75 hover:bg-ink/5 hover:text-ink",
                  )}
                  onClick={() => setOpen(false)}
                >
                  {child.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // `undefined` means "follow the current page": its section opens by default, and a tap can still close it.
  const [expanded, setExpanded] = useState<string | null | undefined>(undefined);
  const [menu, setMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const scrollTarget = useRef<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setExpanded(undefined);
    setMenu(null);
  }, [pathname]);

  useEffect(() => {
    if (scrollTarget.current !== pathname) return;
    scrollTarget.current = null;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className="sticky top-0 z-50 sm:-mb-3"
      onClickCapture={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target instanceof Element ? event.target.closest("a") : null;
        if (!(link instanceof HTMLAnchorElement)) return;
        if (link.origin !== window.location.origin || link.hash || link.target === "_blank") return;
        if (link.pathname === pathname) {
          if (link.search === window.location.search && !window.location.hash) event.preventDefault();
          scrollTarget.current = null;
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        } else {
          scrollTarget.current = link.pathname;
        }
        setOpen(false);
      }}
    >
      {/* Blur and tint live on sibling layers: a child of a backdrop-filter element cannot sample the page behind it. */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 backdrop-blur-xl transition-colors duration-300 motion-reduce:transition-none",
          scrolled ? "bg-page/80" : "bg-page/95",
        )}
      />
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 top-full h-10 backdrop-blur-[6px] transition-opacity duration-500 [mask-image:linear-gradient(to_bottom,black,transparent)] motion-reduce:transition-none",
          scrolled ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-px bg-ink/10 transition-opacity duration-300 motion-reduce:transition-none",
          scrolled ? "opacity-100" : "opacity-0",
        )}
      />
      <div className="relative flex h-16 w-full items-center justify-between gap-3 px-5 sm:h-19 sm:px-10">
        <Link href="/" scroll={false} aria-label="IHSAAN home" className="flex h-11 shrink-0 items-center">
          <Wordmark className="h-6 w-auto" />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 xl:flex">
          {NAV_LINKS.map((item) => (
            <DesktopNavItem
              key={item.href}
              item={item}
              pathname={pathname}
              open={menu === item.href}
              setOpen={(next) => setMenu((current) => (next ? item.href : current === item.href ? null : current))}
            />
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ButtonLink
            href={MEMBER_PORTAL.href}
            external
            tone="ghost"
            className="whitespace-nowrap max-sm:hidden"
          >
            {MEMBER_PORTAL.label}
          </ButtonLink>
          <ButtonLink
            href={GET_INVOLVED.href}
            scroll={false}
            className="whitespace-nowrap max-sm:hidden"
          >
            {GET_INVOLVED.label}
          </ButtonLink>
          <button
            type="button"
            className="flex size-10 items-center justify-center rounded-xl text-ink hover:bg-ink/10 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d={open ? "M6 6l12 12" : "M4 8h16"}
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                className="transition-all"
              />
              <path
                d={open ? "M18 6L6 18" : "M4 16h16"}
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                className="transition-all"
              />
            </svg>
          </button>
        </div>
      </div>

      <div
        className={cn(
          "absolute inset-x-0 top-full grid bg-page transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] xl:hidden",
          open ? "grid-rows-[1fr] border-b border-ink/10" : "grid-rows-[0fr]",
        )}
      >
        <nav
          id="mobile-nav"
          aria-label="Mobile primary"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain sm:max-h-[calc(100dvh-4.75rem)]"
          inert={!open}
        >
          <div className="w-full px-5 pt-2 pb-5 sm:px-10">
            {NAV_LINKS.map((item) => {
              const children = item.children;
              const showChildren = Boolean(children?.length) && (expanded === undefined ? itemIsActive(pathname, item) : expanded === item.href);

              if (!children?.length) {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    scroll={false}
                    onClick={() => setOpen(false)}
                    className="block border-b border-ink/10 py-3.5 text-lg font-semibold tracking-[-0.02em] text-ink"
                  >
                    {item.label}
                  </Link>
                );
              }

              return (
                <div key={item.href} className="border-b border-ink/10">
                  <div className="flex items-center gap-2">
                    <Link
                      href={item.href}
                      scroll={false}
                      onClick={() => setOpen(false)}
                      className="flex-1 py-3.5 text-lg font-semibold tracking-[-0.02em] text-ink"
                    >
                      {item.label}
                    </Link>
                    <button
                      type="button"
                      className="flex size-10 items-center justify-center rounded-xl text-ink hover:bg-ink/10"
                      aria-expanded={showChildren}
                      aria-controls={`mobile-sub-${item.href.slice(1)}`}
                      aria-label={`${showChildren ? "Hide" : "Show"} ${item.label} links`}
                      onClick={() => setExpanded(showChildren ? null : item.href)}
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 10 10"
                        aria-hidden
                        className={cn("transition-transform", showChildren && "rotate-180")}
                      >
                        <path
                          d="M2 3.5L5 6.5L8 3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                      showChildren ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <ul
                      id={`mobile-sub-${item.href.slice(1)}`}
                      inert={!showChildren}
                      className="min-h-0 space-y-1 overflow-hidden pl-3"
                    >
                      {children.map((child, index) => (
                        <li key={`${child.href}-${child.label}`} className={index === children.length - 1 ? "pb-3" : undefined}>
                          <Link
                            href={child.href}
                            scroll={false}
                            onClick={() => setOpen(false)}
                            className="block rounded-xl px-3 py-2 text-base font-medium text-ink/75 hover:bg-ink/5 hover:text-ink"
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
            <ButtonLink href={MEMBER_PORTAL.href} external tone="ghost" className="mt-4 w-full">
              {MEMBER_PORTAL.label}
            </ButtonLink>
            <ButtonLink href={GET_INVOLVED.href} scroll={false} className="mt-2 w-full">
              {GET_INVOLVED.label}
            </ButtonLink>
          </div>
        </nav>
      </div>
    </header>
  );
}
