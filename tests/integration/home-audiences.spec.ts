// @vitest-environment jsdom
import { assert, expect, it } from "vitest";

const audiences = [
  ["Students", "/start"],
  ["Professionals", "/support#professionals"],
  ["Organisations", "/support#organisations"],
  ["Corporates", "/contact"],
  ["Funders", "/support#donate"],
  ["Networks", "/contact"],
  ["ISocs", "/contact"],
] as const;
const destinationPaths = [...new Set(audiences.map(([, href]) => href.split("#")[0]))];
const hiddenText = '[aria-hidden="true"], [hidden], script, style, template, noscript';

async function fetchPage(route: string) {
  const baseUrl = process.env.BASE_URL;
  if (!baseUrl) throw new Error("Set BASE_URL to the running IHSAAN server");
  const response = await fetch(new URL(route, baseUrl), { signal: AbortSignal.timeout(25_000) });
  expect(response.status, route).toBe(200);
  return response;
}

function visibleText(element: Element) {
  if (element.closest('[aria-hidden="true"], [hidden]')) return "";
  const copy = element.cloneNode(true);
  assert(copy instanceof Element);
  copy.querySelectorAll(hiddenText).forEach((node) => node.remove());
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
}

it("renders Find your place with seven audience links between Programmes and Events", async () => {
  const response = await fetchPage("/");
  expect(response.headers.get("content-type"), "/").toContain("text/html");
  const page = new DOMParser().parseFromString(await response.text(), "text/html");
  const section = page.querySelector("section#audiences");
  assert(section, 'Expected <section id="audiences"> on /');
  const visionSelector = 'section[aria-labelledby="vision-title"]';
  const sections = page.querySelectorAll(`#hero, ${visionSelector}, section#programmes, section#audiences, section#events`);
  expect(Array.from(sections, (item) => item.matches(visionSelector) ? "vision" : item.id)).toEqual([
    "hero", "vision", "programmes", "audiences", "events",
  ]);
  const visionTitle = page.querySelector(`${visionSelector} h2#vision-title`);
  assert(visionTitle, "Expected h2#vision-title inside the vision section");
  expect(visibleText(visionTitle), "Vision heading must have visible text").not.toBe("");

  const title = page.getElementById(section.getAttribute("aria-labelledby") ?? "");
  if (!title?.matches("h2") || !section.contains(title)) {
    throw new Error("#audiences must be labelled by its h2");
  }
  expect(visibleText(title)).toBe("Find your place");
  const header = title.closest("header, hgroup");
  expect(header?.querySelector("p, [role=doc-subtitle]") ?? title.parentElement?.querySelector(":scope > p")).toBeNull();

  const list = section.querySelector("ul, ol, [role=list]");
  assert(list, "#audiences must contain a list");
  const rows = list.querySelectorAll("li, [role=listitem]");
  expect(rows).toHaveLength(audiences.length);
  audiences.forEach(([name, href], index) => {
    const headings = rows[index].querySelectorAll("h3");
    expect(headings, name).toHaveLength(1);
    expect(visibleText(headings[0])).toBe(name);
    const links = rows[index].querySelectorAll("a");
    expect(links, name).toHaveLength(1);
    expect(links[0].getAttribute("href"), name).toBe(href);
    expect(visibleText(links[0]), `${name} link must have visible text`).not.toBe("");
  });
});

it.each(destinationPaths)("serves the audience destination %s", async (route) => {
  const response = await fetchPage(route);
  const fragments = audiences.flatMap(([, href]) => {
    const [pathname, id] = href.split("#");
    return pathname === route && id ? [id] : [];
  });
  if (fragments.length === 0) {
    await response.body?.cancel();
    return;
  }

  expect(response.headers.get("content-type"), route).toContain("text/html");
  const page = new DOMParser().parseFromString(await response.text(), "text/html");
  for (const id of fragments) {
    expect(page.getElementById(id), `${route}#${id}`).not.toBeNull();
  }
});
