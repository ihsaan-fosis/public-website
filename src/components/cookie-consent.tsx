"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { buttonClassName } from "./ui";

const STORAGE_KEY = "cookie-consent";
const SERVER_SNAPSHOT = "server";

type Choice = "accepted" | "declined";

const listeners = new Set<() => void>();
let memoryChoice: Choice | null = null;

function readChoice(): Choice | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "accepted" || stored === "declined") return stored;
  } catch {
    // Blocked storage: fall back to the choice made during this visit.
  }
  return memoryChoice;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function setChoice(choice: Choice) {
  memoryChoice = choice;
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // The choice still applies for this visit.
  }
  listeners.forEach((listener) => listener());
}

/** Returns "server" until the browser can read the stored choice. */
function useChoice(): Choice | "none" | typeof SERVER_SNAPSHOT {
  return useSyncExternalStore(subscribe, () => readChoice() ?? "none", () => SERVER_SNAPSHOT);
}

/** Asks once, on the page that loads LaunchGood. Hidden after the visitor chooses. */
export function CookieBanner() {
  if (useChoice() !== "none") return null;

  return (
    <section
      aria-label="Cookie choices"
      className="fixed inset-x-2 bottom-2 z-50 flex flex-col gap-3 rounded-xl border border-ink/10 bg-page p-4 shadow-md sm:inset-x-auto sm:bottom-4 sm:left-4 sm:max-w-xs"
    >
      <p className="text-xs leading-5 text-ink/70">
        We set no cookies of our own. The LaunchGood donation form does. See our{" "}
        <Link href="/privacy" className="font-medium text-ink underline underline-offset-4">
          privacy policy
        </Link>
        .
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setChoice("declined")}
          className={buttonClassName({ tone: "ghost", size: "compact", className: "flex-1" })}
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => setChoice("accepted")}
          className={buttonClassName({ size: "compact", className: "flex-1" })}
        >
          Accept
        </button>
      </div>
    </section>
  );
}

/** `children` render only after the visitor accepts; until then `fallback` shows. Nothing renders until the choice is read. */
export function ConsentGate({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const choice = useChoice();
  if (choice === SERVER_SNAPSHOT) return null;
  return choice === "accepted" ? children : fallback;
}

export function AcceptCookiesButton({ children }: { children: ReactNode }) {
  return (
    <button type="button" onClick={() => setChoice("accepted")} className={buttonClassName()}>
      {children}
    </button>
  );
}

/** Lets a visitor take back consent and unload the form. */
export function WithdrawConsentButton({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <button type="button" onClick={() => setChoice("declined")} className={className}>
      {children}
    </button>
  );
}
