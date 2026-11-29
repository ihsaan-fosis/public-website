// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

// Exercise the running Next.js HTTP surface without installing a browser runner.
// BASE_URL reuses an explicitly selected server and avoids a second dev-server lock.
const baseUrl = process.env.BASE_URL;
const responses = new Map<string, Promise<{ body: string; status: number; contentType: string | null; location: string | null }>>();
const signup = "https://portal.ihsaan.network/sign-up";
const whatsapp =
  "https://docs.google.com/forms/d/e/1FAIpQLSehrwaRiPVkVI3UVq23jv4SZBZ540kC2D-PW84OeUIT9FIu6Q/viewform";
const professionalForm =
  "https://docs.google.com/forms/d/e/1FAIpQLSdrT7sgjnP6aqgL6qLwcEQZWr_qHHlf9AWa6Qr8ZEr77I9gTQ/viewform";

async function responseFor(path: string) {
  if (!baseUrl) throw new Error("Set BASE_URL to the running IHSAAN public website, for example http://localhost:3000");
  let response = responses.get(path);
  if (!response) {
    response = fetch(new URL(path, baseUrl).href, { signal: AbortSignal.timeout(25_000), redirect: "manual" }).then(async (result) => {
      const raw = await result.text();
      const metadata = { status: result.status, contentType: result.headers.get("content-type"), location: result.headers.get("location") };
      console.info("Public HTTP response", { path, ...metadata, bodyPreview: raw.slice(0, 160) });
      return { ...metadata, body: raw };
    });
    responses.set(path, response);
  }
  return response;
}

async function body(path: string, expectedContentType: string) {
  const result = await responseFor(path);
  expect(result.status, `${path}: ${JSON.stringify({ status: result.status, contentType: result.contentType })}`).toBe(200);
  expect(result.contentType, path).toContain(expectedContentType);
  return result.body;
}

async function page(path: string) {
  const html = await body(path, "text/html");
  const parsed = new DOMParser().parseFromString(html, "text/html");
  const fragment = document.createDocumentFragment();
  return fragment.appendChild(document.importNode(parsed.documentElement, true));
}

function visibleText(element: HTMLElement) {
  const copy = element.cloneNode(true);
  if (!(copy instanceof HTMLElement)) throw new Error("Missing rendered content");
  copy.querySelectorAll('[aria-hidden="true"], [hidden], script, style, template, noscript').forEach((node) => node.remove());
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
}

function sectionForHeading(root: HTMLElement, name: string) {
  const heading = within(root).getByRole("heading", { name });
  const section = heading.closest("section");
  if (!section) throw new Error(`Missing section for ${name}`);
  return section;
}

const heroTitle = "Turn your degree into a career.";
const retiredRoutes = ["/volunteer", "/donate", "/professionals"];

describe("member landing page over HTTP", () => {
  it("puts account creation first in the hero, with a separate professionals link", async () => {
    const root = await page("/start");
    const main = within(root).getByRole("main");
    expect(within(main).getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const hero = sectionForHeading(main, heroTitle);
    expect(within(hero).getByRole("heading", { level: 1, name: heroTitle })).toHaveAccessibleName(heroTitle);
    const links = within(hero).getAllByRole("link");
    expect(links[0]).toHaveAccessibleName("Create your account");
    expect(links[0]).toHaveAttribute("href", signup);
    expect(links[1]).toHaveAccessibleName("Are you a professional?");
    expect(within(hero).getByRole("link", { name: "Are you a professional?" }))
      .toHaveAttribute("href", "/support#professionals");
  });

  it("repeats the same account destination after the hero", async () => {
    const main = within(await page("/start")).getByRole("main");
    const hero = sectionForHeading(main, heroTitle);
    const links = within(main).getAllByRole("link", { name: "Create your account" });
    expect(links.length).toBeGreaterThanOrEqual(2);
    for (const link of links) expect(link).toHaveAttribute("href", signup);
    const closing = links.at(-1);
    if (!closing) throw new Error("Missing closing account link");
    expect(hero.contains(closing)).toBe(false);
    expect(hero.compareDocumentPosition(closing) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
  });

  it("lists exactly the six programme benefits below What you get", async () => {
    const main = within(await page("/start")).getByRole("main");
    const section = sectionForHeading(main, "What you get");
    const heading = within(section).getByRole("heading", { name: "What you get" });
    const list = within(section).getByRole("list");
    expect(heading.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(6);
    expect(items.map((item) => within(item).getByRole("heading", { level: 3 }).textContent).sort()).toEqual([
      "Career Conferences",
      "Hackathons",
      "Insight Events",
      "Mentorship",
      "Summer Internship Programme",
      "Webinars & Workshops",
    ]);
  });

  it("leaves volunteering and the WhatsApp application to the support page", async () => {
    const main = within(await page("/start")).getByRole("main");
    expect(within(main).queryByRole("heading", { name: "More ways in" })).toBeNull();
    const hrefs = within(main).getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(hrefs).not.toContain("/volunteer");
    expect(hrefs).not.toContain(whatsapp);
    expect(hrefs).toContain("/support#professionals");
  });

  it("removes the old chooser, held destinations, home FAQ and contact strip", async () => {
    const root = await page("/start");
    const main = within(root).getByRole("main");
    expect(within(main).getByRole("heading", { level: 1, name: heroTitle })).toHaveAccessibleName(heroTitle);
    expect(within(root).queryByRole("combobox", { hidden: true })).toBeNull();
    expect(within(root).queryByRole("link", { name: "Explore programmes" })).toBeNull();
    expect(within(root).queryByRole("button", { name: "Explore programmes" })).toBeNull();
    const text = visibleText(root);
    expect(text).not.toMatch(/membership|filter by audience|show steps for|Contact IHSAAN/i);
    for (const name of [
      "Not sure where to start?",
      "Ways to get involved",
      "Good to know before you join",
      "What is IHSAAN?",
      "What is the member portal?",
      "Who can get involved?",
      "What programmes does IHSAAN run?",
      "Can I get a mentor?",
      "Do you help students find internships?",
      "Are your resources free?",
      "How can my organisation partner with IHSAAN?",
    ]) expect(text).not.toContain(name);
    for (const link of root.querySelectorAll("a[href]")) {
      expect(link.getAttribute("href")).not.toMatch(/forms\.gle|tally\.so|opportunities-tracker/i);
    }
  });
});

describe("support page over HTTP", () => {
  it("serves one support heading, its own title and the production canonical", async () => {
    const root = await page("/support");
    expect(within(root).getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(within(root).getByRole("heading", { level: 1, name: "Support IHSAAN." })).toHaveAccessibleName("Support IHSAAN.");
    expect(root.querySelector("title")?.textContent).toBe("Support us | IHSAAN");
    expect(root.querySelector('link[rel="canonical"]')).toHaveAttribute("href", "https://ihsaan.network/support");
  });

  it("orders the four uniquely addressable sections and gives each its own heading", async () => {
    const main = within(await page("/support")).getByRole("main");
    const ids = ["volunteer", "professionals", "organisations", "donate"];
    const sections = main.querySelectorAll<HTMLElement>("section#volunteer, section#professionals, section#organisations, section#donate");
    expect([...sections].map((section) => section.id)).toEqual(ids);
    for (const id of ids) {
      expect(main.querySelectorAll(`#${id}`), `Unique #${id}`).toHaveLength(1);
    }
    for (const section of sections) {
      const headings = within(section).getAllByRole("heading", { level: 2 });
      expect(headings).toHaveLength(1);
      expect(visibleText(headings[0]), `Heading for #${section.id}`).not.toBe("");
    }
    expect(within(main).queryByRole("heading", { name: "Volunteer for IHSAAN" })).toBeNull();
  });

  it("keeps the unpaid openings board and the General Application dialog trigger", async () => {
    const root = await page("/support");
    const section = root.querySelector<HTMLElement>("section#volunteer");
    if (!section) throw new Error("Missing volunteer section");
    expect(visibleText(section)).toMatch(/unpaid/i);
    const board = within(section).getByRole("list", { name: "Open volunteer roles" });
    const rows = within(board).getAllByRole("listitem");
    expect(rows.length).toBeGreaterThanOrEqual(1);
    const general = rows.find((row) => /General Application/.test(visibleText(row)));
    if (!general) throw new Error("Missing General Application opening");
    expect(within(general).getByRole("button", { name: /^Apply$/ })).toHaveAttribute("type", "button");
    expect(within(root).queryByRole("dialog")).toBeNull();
  });

  it("keeps LaunchGood and the consent fallback payload without loading an iframe before consent", async () => {
    const root = await page("/support");
    const section = root.querySelector<HTMLElement>("section#donate");
    if (!section) throw new Error("Missing donation section");
    expect(visibleText(section)).toContain("LaunchGood");
    expect(within(section).getByRole("link", { name: "View the campaign" })).toHaveAttribute(
      "href",
      "https://www.launchgood.com/v4/campaign/empower_muslim_students_to_unlock_their_dream_careers?src=7018101",
    );
    expect(section.querySelector("iframe")).toBeNull();
    // ConsentGate renders only after hydration. HTTP can verify its payload, not the click flow.
    const html = await body("/support", "text/html");
    expect(html).toContain("Accept cookies and load the form");
    expect(html).toContain("Donate to IHSAAN on LaunchGood");
    expect(html).toContain("https://www.launchgood.com/v4/checkout/empower_muslim_students_to_unlock_their_dream_careers?");
  });

  it.each([
    ["professional", "Professional network", "Join the professional network", professionalForm],
    ["mentor", "Mentor on My Muslim Mentor", "Become a mentor on MMM", "https://mymuslimmentor.com/signup"],
    ["community", "WhatsApp community", "Apply to join the WhatsApp community", whatsapp],
    ["alumni", "Alumni network", "Ask about the alumni network", "/contact"],
    ["partner", "Partner with IHSAAN", "Partner with us", "/contact"],
  ])("keeps #%s addressable with its own heading and destination", async (id, title, label, href) => {
    const main = within(await page("/support")).getByRole("main");
    const items = main.querySelectorAll<HTMLElement>(`#${id}`);
    expect(items).toHaveLength(1);
    const item = items[0];
    expect(item.tagName).toBe("LI");
    expect(within(item).getByRole("heading", { name: title })).toHaveAccessibleName(title);
    expect(within(item).getByRole("link", { name: label })).toHaveAttribute("href", href);
    expect(item.closest("section")?.id).toBe(id === "partner" ? "organisations" : "professionals");
    if (id === "community") expect(visibleText(item)).toMatch(/not an automatic invitation/i);
  });

  it("does not offer portal signup, an audience filter or held destinations", async () => {
    const root = await page("/support");
    const main = within(root).getByRole("main");
    expect(within(main).getByRole("heading", { level: 1, name: "Support IHSAAN." })).toHaveAccessibleName("Support IHSAAN.");
    expect(within(root).queryByRole("combobox", { hidden: true })).toBeNull();
    expect(visibleText(root)).not.toMatch(/membership|filter by audience|show steps for/i);
    for (const link of main.querySelectorAll("a[href]")) {
      expect(link.getAttribute("href")).not.toMatch(/forms\.gle|tally\.so|opportunities-tracker/i);
      expect(link.getAttribute("href")).not.toBe(signup);
    }
  });
});

describe("public discovery over HTTP", () => {
  it("links Support us from the primary navigation and footer without retired navigation labels", async () => {
    const root = await page("/start");
    const primary = within(root).getByRole("navigation", { name: /^Primary$/ });
    expect(within(primary).getByRole("link", { name: /^Support us$/ })).toHaveAttribute("href", "/support");
    expect(within(primary).queryByRole("link", { name: /^(Volunteer|Donate)$/i })).toBeNull();
    const footer = within(await page("/start")).getByRole("contentinfo");
    expect(within(footer).getByRole("link", { name: /^Support us$/ })).toHaveAttribute("href", "/support");
  });

  it.each(["/", "/start"])("removes retired route links from all of %s, including the footer and hidden navigation", async (route) => {
    const root = await page(route);
    for (const link of root.querySelectorAll("a[href]")) {
      const href = link.getAttribute("href");
      if (!href) continue;
      const url = new URL(href, baseUrl);
      if (url.origin === new URL(baseUrl!).origin || url.origin === "https://ihsaan.network") {
        expect(retiredRoutes, `${route} links to ${href}`).not.toContain(url.pathname.replace(/\/$/, ""));
      }
    }
  });

  it.each(["/", "/start"])("points the professional audience links on %s to the support section", async (route) => {
    const main = within(await page(route)).getByRole("main");
    const links = within(main).getAllByRole("link", { name: /^(Are you a professional\?|Professionals and organisations)$/ });
    for (const link of links) expect(link).toHaveAttribute("href", "/support#professionals");
  });

  it.each(retiredRoutes)("returns a real 404, not a redirect, for %s", async (route) => {
    const result = await responseFor(route);
    expect(result.status, route).toBe(404);
    expect(result.contentType, route).toContain("text/html");
    expect(result).toHaveProperty("location", null);
  });

  it("publishes both landing pages in the sitemap", async () => {
    const xml = await body("/sitemap.xml", "xml");
    const sitemap = new DOMParser().parseFromString(xml, "application/xml");
    const urls = [...sitemap.querySelectorAll("loc")].map((node) => node.textContent);
    expect(urls).toContain("https://ihsaan.network/start");
    expect(urls).toContain("https://ihsaan.network/support");
    for (const route of retiredRoutes) expect(urls).not.toContain(`https://ihsaan.network${route}`);
  });

  it("publishes both landing pages in llms.txt", async () => {
    const llms = await body("/llms.txt", "text/plain");
    expect(llms).toContain("- [/start](/start)");
    expect(llms).toContain("- [/support](/support)");
    for (const route of retiredRoutes) expect(llms).not.toContain(route);
  });

  it("links the privacy policy donation reference to the support donation section", async () => {
    const main = within(await page("/privacy")).getByRole("main");
    expect(within(main).getByRole("link", { name: /^donation page$/ })).toHaveAttribute("href", "/support#donate");
  });

  it("keeps the member canonical and a description without mentors or partners", async () => {
    const member = await page("/start");
    expect(member.querySelector('link[rel="canonical"]')).toHaveAttribute("href", "https://ihsaan.network/start");
    const description = member.querySelector('meta[name="description"]')?.getAttribute("content");
    expect(description).toEqual(expect.any(String));
    expect(description).not.toMatch(/mentor|partner/i);
  });
});
