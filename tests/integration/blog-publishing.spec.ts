// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/resources",
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error("NEXT_HTTP_ERROR_FALLBACK;404");
  },
}));

// Exercise server pages, discovery routes and the real Convex HTTP client together.
// Only the remote Convex transport is substituted: no deployment or data writes are approved.
const calls: string[] = [];
const legacySlug = "civil-service-summer-internship";
const article = {
  slug: "published-backend-article",
  title: "Published backend article",
  summary: "A published article served from the shared backend.",
  authorName: "Example Author",
  tags: ["Careers"],
  imageUrl: "https://images.example.com/cover.webp",
  imageAlt: "A programme session",
  publishedAt: Date.UTC(2026, 9, 31),
  bodyMd: "## Workshop lessons\n\nA complete published story.\n\n<script>alert(1)</script>\n\n[unsafe](javascript:alert%281%29)",
};
const resource = {
  slug: "member-resource-guide",
  title: "Member resource guide",
  summary: "A resource from the member portal.",
  categoryTitle: "Careers",
  bodyMd: article.bodyMd,
};
let empty = false;
let resourceAvailable = false;
let locked: boolean | undefined;
let kind: "article" | "blog" = "blog";
let returnedBody = article.bodyMd;
let imageUrl = article.imageUrl;
let imageAlt = article.imageAlt;
let publishedAt: number | undefined = article.publishedAt;

beforeEach(() => {
  calls.length = 0;
  empty = false;
  resourceAvailable = false;
  locked = undefined;
  kind = "blog";
  returnedBody = article.bodyMd;
  imageUrl = article.imageUrl;
  imageAlt = article.imageAlt;
  publishedAt = article.publishedAt;
  vi.stubEnv("CONVEX_URL", "https://public-content-fixture.convex.cloud");
  vi.stubGlobal("fetch", vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
    const request = JSON.parse(String(init?.body)) as { path: string; args: [{ slug?: string }] };
    calls.push(request.path);
    if (request.path === "blogPosts:listPublished") {
      return Response.json({ status: "success", value: empty ? [] : [{ ...article, imageUrl, imageAlt, publishedAt, kind, locked, bodyMd: undefined }] });
    }
    if (request.path === "blogPosts:getPublished") {
      return Response.json({ status: "success", value: !empty && request.args[0].slug === article.slug ? { ...article, imageUrl, imageAlt, publishedAt, kind, locked, bodyMd: returnedBody } : null });
    }
    if (request.path === "resources:listPublic") {
      return Response.json({ status: "success", value: resourceAvailable ? [{ ...resource, thumbnailUrl: imageUrl, locked, bodyMd: undefined }] : [] });
    }
    if (request.path === "resources:getBySlug") {
      return Response.json({ status: "success", value: resourceAvailable && request.args[0].slug === resource.slug ? { ...resource, thumbnailUrl: imageUrl, locked, bodyMd: returnedBody } : null });
    }
    throw new Error(`Unexpected backend access: ${request.path}`);
  }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("locked articles through the real public article page", () => {
  // Server rendering, decoding and the Convex HTTP client remain real. Only the
  // remote transport is substituted, so no member data or live deployment is needed.
  const sources = [
    { name: "Resources article", source: "resource", kind: "article" as const, slug: resource.slug, portalPath: `/resources/${resource.slug}`, title: resource.title },
    { name: "blog post", source: "blog", kind: "blog" as const, slug: article.slug, portalPath: `/blog/${article.slug}`, title: article.title },
    { name: "article published in Blog", source: "blog", kind: "article" as const, slug: article.slug, portalPath: `/blog/${article.slug}`, title: article.title },
  ];

  describe.each(sources)("$name", (entry) => {
    beforeEach(() => {
      resourceAvailable = entry.source === "resource";
      kind = entry.kind;
    });

    it("serves the resources list without the article body and marks the page noindex", async () => {
      // The members-only dialog mounts through a client portal, so this check covers the
      // server guarantees: list chrome, no body, and noindex. Portal links are covered in browser checks.
      locked = true;
      returnedBody = "## Opening section\n\nA public preview of the member article.";
      const { default: PostPage, generateMetadata } = await import("../../src/app/resources/[slug]/page");
      const html = renderToStaticMarkup(await PostPage({ params: Promise.resolve({ slug: entry.slug }) }));
      const document = new DOMParser().parseFromString(html, "text/html");
      document.querySelectorAll('[aria-hidden]:not([aria-hidden="false"]),script,style').forEach((node) => node.remove());

      expect.soft(document.body.textContent).toContain("Articles and blogs from the IHSAAN community");
      expect.soft(document.body.textContent).toContain(entry.title);
      expect.soft(document.body.textContent).not.toContain("A public preview of the member article.");
      expect.soft(document.body.textContent).not.toContain("A complete published story.");
      expect.soft(document.body.textContent).not.toContain("Workshop lessons");

      const metadata = await generateMetadata({ params: Promise.resolve({ slug: entry.slug }) });
      expect.soft(metadata.robots).toEqual({ index: false });
      expect.soft(metadata.alternates?.canonical).toBe(`/resources/${entry.slug}`);
      expect(calls).toContain(entry.source === "resource" ? "resources:getBySlug" : "blogPosts:getPublished");
    });

    it.each([false, undefined])("honors locked=%s the same way as the portal", async (choice) => {
      locked = choice;
      // Resources default to locked when the portal omits the field; blog posts stay open.
      const open = entry.source !== "resource" || choice === false;
      const { default: PostPage } = await import("../../src/app/resources/[slug]/page");
      const html = renderToStaticMarkup(await PostPage({ params: Promise.resolve({ slug: entry.slug }) }));
      const document = new DOMParser().parseFromString(html, "text/html");
      document.querySelectorAll('[aria-hidden]:not([aria-hidden="false"]),script,style').forEach((node) => node.remove());
      if (open) {
        expect(document.body.textContent).toContain("A complete published story.");
        expect(document.body.textContent).not.toContain("Members only");
        expect([...document.querySelectorAll("a[href]")].some((link) =>
          link.getAttribute("href")?.includes(`redirect_url=${encodeURIComponent(entry.portalPath)}`),
        )).toBe(false);
      } else {
        expect(document.body.textContent).toContain("Articles and blogs from the IHSAAN community");
        expect(document.body.textContent).not.toContain("A complete published story.");
      }
    });
  });

  it("leaves locked article addresses out of the sitemap", async () => {
    locked = true;
    const { default: sitemap } = await import("../../src/app/sitemap");
    const urls = (await sitemap()).map(({ url }) => url);
    expect(urls).toContain("https://ihsaan.network/resources");
    expect(urls).not.toContain(`https://ihsaan.network/resources/${article.slug}`);
  });
});

describe("published blog data through public server routes", () => {
  it("renders backend articles on the index without loading any private API", async () => {
    const { default: ResourcesPage } = await import("../../src/app/resources/page");
    const html = renderToStaticMarkup(await ResourcesPage());
    expect(html).toContain(article.title);
    expect(html).toContain(`/resources/${article.slug}`);
    expect(calls).toContain("blogPosts:listPublished");
    expect(calls).toContain("resources:listPublic");
    expect(calls.every((path) => ["blogPosts:listPublished", "resources:listPublic"].includes(path))).toBe(true);
  });

  it("renders safe Markdown and correct metadata for a newly published slug", async () => {
    const { default: PostPage, generateMetadata } = await import("../../src/app/resources/[slug]/page");
    const params = Promise.resolve({ slug: article.slug });
    const html = renderToStaticMarkup(await PostPage({ params }));
    expect(html).toContain("A complete published story.");
    expect(html).toContain("Workshop lessons");
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).not.toContain('href="javascript:');
    expect(html).toContain(article.imageUrl);
    const document = new DOMParser().parseFromString(html, "text/html");
    expect(document.querySelector(`img[src="${article.imageUrl}"]`)).not.toBeNull();
    expect(html).not.toContain(`https://ihsaan.network${article.imageUrl}`);
    const metadata = await generateMetadata({ params });
    expect(metadata.title).toBe(article.title);
    expect(metadata.alternates?.canonical).toBe(`/resources/${article.slug}`);
    expect(metadata.openGraph).toMatchObject({
      type: "article",
      url: `/resources/${article.slug}`,
      title: `${article.title} | IHSAAN`,
      description: article.summary,
      images: [{ url: article.imageUrl, alt: article.imageAlt }],
      authors: [article.authorName],
      publishedTime: new Date(article.publishedAt).toISOString(),
      tags: article.tags,
    });
    expect(metadata.twitter).toMatchObject({
      title: `${article.title} | IHSAAN`,
      description: article.summary,
      images: [article.imageUrl],
    });
    expect(calls).toContain("blogPosts:getPublished");
  });

  it("publishes the same live catalog in sitemap and llms.txt", async () => {
    const { default: sitemap } = await import("../../src/app/sitemap");
    const { GET } = await import("../../src/app/llms.txt/route");
    expect(await sitemap()).toEqual(expect.arrayContaining([
      expect.objectContaining({ url: `https://ihsaan.network/resources/${article.slug}` }),
    ]));
    expect(await (await GET()).text()).toContain(`/resources/${article.slug}`);
  });

  it("optimises first-party absolute covers but keeps an absolute BlogPosting image", async () => {
    imageUrl = "https://ihsaan.network/media/faithful-talent-hd.webp";
    const { default: PostPage } = await import("../../src/app/resources/[slug]/page");
    const html = renderToStaticMarkup(await PostPage({ params: Promise.resolve({ slug: article.slug }) }));
    const document = new DOMParser().parseFromString(html, "text/html");
    const cover = document.querySelector('img[alt="A programme session"]');
    expect.soft(cover?.getAttribute("src")).toContain("/_next/image?url=%2Fmedia%2Ffaithful-talent-hd.webp");
    expect.soft(cover?.getAttribute("srcset") ?? "").toContain("/_next/image?url=%2Fmedia%2Ffaithful-talent-hd.webp");
    expect.soft(document.querySelector(`img[src="${imageUrl}"]`)).toBeNull();
    const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')];
    // JSON is emitted by the real page and selected by schema type, not script order.
    const schemas = scripts.map((script) => JSON.parse(script.textContent ?? "null"));
    expect(schemas.find((schema) => schema["@type"] === "BlogPosting")?.image).toContain(imageUrl);
  });

  describe.each([
    ["network rejection", () => Promise.reject(new Error("Convex transport unavailable"))],
    ["HTTP 500", () => Promise.resolve(new Response("Backend unavailable", { status: 500 }))],
    ["non-JSON success", () => Promise.resolve(new Response("not JSON", { status: 200 }))],
    ["unexpected response shape", () => Promise.resolve(Response.json({ status: "success", value: { unexpected: true } }))],
  ])("backend failure: %s", (_name, unavailable) => {
    beforeEach(() => {
      vi.stubGlobal("fetch", vi.fn(unavailable));
    });

    it("rejects article rendering with an ordinary error instead of notFound", async () => {
      const { default: PostPage } = await import("../../src/app/resources/[slug]/page");
      const result = PostPage({ params: Promise.resolve({ slug: article.slug }) });
      await expect(result).rejects.toBeInstanceOf(Error);
      await expect(result).rejects.not.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/);
    });

    it("rejects article metadata with an ordinary error instead of notFound", async () => {
      const { generateMetadata } = await import("../../src/app/resources/[slug]/page");
      const result = generateMetadata({ params: Promise.resolve({ slug: article.slug }) });
      await expect(result).rejects.toBeInstanceOf(Error);
      await expect(result).rejects.not.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/);
    });

    it("rejects the sitemap instead of silently dropping published URLs", async () => {
      const { default: sitemap } = await import("../../src/app/sitemap");
      await expect(sitemap()).rejects.toBeInstanceOf(Error);
    });

    it("rejects llms.txt instead of silently dropping published URLs", async () => {
      const { GET } = await import("../../src/app/llms.txt/route");
      await expect(GET()).rejects.toBeInstanceOf(Error);
    });

    it("rejects the resources index instead of claiming no posts are published", async () => {
      const { default: ResourcesPage } = await import("../../src/app/resources/page");
      await expect(ResourcesPage()).rejects.toBeInstanceOf(Error);
    });
  });

  it("publishes article breadcrumbs from Home through Resources", async () => {
    const { default: PostPage } = await import("../../src/app/resources/[slug]/page");
    const html = renderToStaticMarkup(await PostPage({ params: Promise.resolve({ slug: article.slug }) }));
    const document = new DOMParser().parseFromString(html, "text/html");
    const schemas = [...document.querySelectorAll('script[type="application/ld+json"]')]
      .flatMap((script) => JSON.parse(script.textContent ?? "null"))
      .flatMap((schema) => schema?.["@graph"] ?? [schema]);
    const breadcrumb = schemas.find((schema) => schema?.["@type"] === "BreadcrumbList");
    expect(breadcrumb, "Article BreadcrumbList").toBeDefined();
    expect(breadcrumb?.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://ihsaan.network/" },
      { "@type": "ListItem", position: 2, name: "Resources", item: "https://ihsaan.network/resources" },
      { "@type": "ListItem", position: 3, name: article.title, item: `https://ihsaan.network/resources/${article.slug}` },
    ]);
  });

  it("links the BlogPosting publisher to the site's Organization identity", async () => {
    const { default: PostPage } = await import("../../src/app/resources/[slug]/page");
    const html = renderToStaticMarkup(await PostPage({ params: Promise.resolve({ slug: article.slug }) }));
    const document = new DOMParser().parseFromString(html, "text/html");
    const schemas = [...document.querySelectorAll('script[type="application/ld+json"]')]
      .flatMap((script) => JSON.parse(script.textContent ?? "null"))
      .flatMap((schema) => schema?.["@graph"] ?? [schema]);
    expect(schemas.find((schema) => schema?.["@type"] === "BlogPosting")?.publisher?.["@id"])
      .toBe("https://ihsaan.network/#organization");
  });

  it.each([article.imageAlt, ""])("uses the cover alt or title in article Open Graph metadata (alt=%s)", async (alt) => {
    imageAlt = alt;
    const { generateMetadata } = await import("../../src/app/resources/[slug]/page");
    const metadata = await generateMetadata({ params: Promise.resolve({ slug: article.slug }) });
    expect(metadata.openGraph).toMatchObject({ images: [{ url: article.imageUrl, alt: alt || article.title }] });
  });

  it("uses the actual publication timestamp for resources sitemap entries only", async () => {
    const { default: sitemap } = await import("../../src/app/sitemap");
    const entries = await sitemap();
    const post = entries.find((entry) => entry.url === `https://ihsaan.network/resources/${article.slug}`);
    expect(post, "Published article must occur in the sitemap").toBeDefined();
    expect(post?.lastModified, "Published article lastModified").toBeDefined();
    expect(new Date(post!.lastModified!).toISOString()).toBe(new Date(article.publishedAt).toISOString());
    for (const entry of entries.filter((entry) => !entry.url.startsWith("https://ihsaan.network/resources/"))) {
      expect(entry.lastModified, entry.url).toBeUndefined();
    }
  });

  it("does not invent a lastModified value for an undated resources article", async () => {
    publishedAt = undefined;
    const { default: sitemap } = await import("../../src/app/sitemap");
    const post = (await sitemap()).find((entry) => entry.url === `https://ihsaan.network/resources/${article.slug}`);
    expect(post).toBeDefined();
    expect(post?.lastModified).toBeUndefined();
  });

  it("honors an authoritative empty catalog and does not resurrect an unpublished legacy slug", async () => {
    empty = true;
    const { default: ResourcesPage } = await import("../../src/app/resources/page");
    const { default: PostPage } = await import("../../src/app/resources/[slug]/page");
    const html = renderToStaticMarkup(await ResourcesPage());
    expect(html).toContain("Nothing is published yet.");
    expect(html).not.toContain("<article");
    expect(html).not.toContain(`/resources/${legacySlug}`);
    await expect(PostPage({ params: Promise.resolve({ slug: legacySlug }) })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
    expect(calls).toEqual(["blogPosts:listPublished", "resources:listPublic", "blogPosts:getPublished", "resources:getBySlug"]);
  });

  it.each([undefined, "", "   "])("serves no posts or article URLs without a configured backend (CONVEX_URL=%s)", async (url) => {
    vi.stubEnv("CONVEX_URL", url);
    const { default: ResourcesPage } = await import("../../src/app/resources/page");
    const { default: PostPage } = await import("../../src/app/resources/[slug]/page");
    const { default: sitemap } = await import("../../src/app/sitemap");
    const { GET } = await import("../../src/app/llms.txt/route");

    const html = renderToStaticMarkup(await ResourcesPage());
    expect(html).toContain("Nothing is published yet.");
    expect(html).not.toContain("<article");
    expect(html).not.toContain('href="/resources/');
    await expect(PostPage({ params: Promise.resolve({ slug: legacySlug }) })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);

    const urls = (await sitemap()).map(({ url }) => url);
    expect(urls).toContain("https://ihsaan.network/resources");
    expect(urls.some((url) => url.startsWith("https://ihsaan.network/resources/"))).toBe(false);
    const llms = await (await GET()).text();
    expect(llms).toContain("- [/resources](/resources) Resources:");
    expect(llms).not.toContain("/resources/");
    expect(calls).toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
  });
});
