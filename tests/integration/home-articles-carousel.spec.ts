import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";

it("shows one article at a time on mobile and all articles on desktop or without JavaScript", async () => {
  const baseUrl = process.env.BASE_URL;
  if (!baseUrl) throw new Error("Set BASE_URL to the running IHSAAN server");
  const profile = await mkdtemp(path.join(tmpdir(), "ihsaan-articles-"));
  const browser = spawn(process.env.CHROMIUM_EXECUTABLE ?? "/Applications/Helium.app/Contents/MacOS/Helium", [
    "--headless=new",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ], { detached: true, stdio: "ignore" });
  const exited = once(browser, "exit");
  let socket: WebSocket | undefined;

  try {
    let port = "";
    await expect.poll(async () => {
      port = (await readFile(path.join(profile, "DevToolsActivePort"), "utf8").catch(() => "")).split("\n")[0];
      return port;
    }, { timeout: 5_000 }).not.toBe("");
    const response = await fetch(`http://localhost:${port}/json/list`, { signal: AbortSignal.timeout(5_000) });
    const body = await response.text();
    console.info("Browser target response", {
      status: response.status,
      contentType: response.headers.get("content-type"),
      bodyPreview: body.slice(0, 120),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    // Safety: these are page targets from the local Chromium instance started above.
    const targets = JSON.parse(body) as { type: string; webSocketDebuggerUrl: string }[];
    const target = targets.find((entry) => entry.type === "page");
    if (!target) throw new Error("Chromium did not expose a page target");
    const connection = new WebSocket(target.webSocketDebuggerUrl);
    socket = connection;
    await new Promise<void>((resolve, reject) => {
      connection.addEventListener("open", () => resolve(), { once: true });
      connection.addEventListener("error", () => reject(new Error("Chromium protocol connection failed")), { once: true });
    });

    type Reply = { id: number; result: { result?: { value?: string }; exceptionDetails?: { text: string } }; error?: { message: string } };
    const pending = new Map<number, { resolve: (value: Reply["result"]) => void; reject: (error: Error) => void }>();
    let nextId = 0;
    connection.addEventListener("message", (event) => {
      // Safety: this dedicated connection receives Chromium protocol replies and events only.
      const reply = JSON.parse(String(event.data)) as Reply;
      const waiting = pending.get(reply.id);
      if (!waiting) return;
      pending.delete(reply.id);
      if (reply.error) waiting.reject(new Error(reply.error.message));
      else waiting.resolve(reply.result);
    });

    function command(method: string, params = {}) {
      return new Promise<Reply["result"]>((resolve, reject) => {
        const id = ++nextId;
        pending.set(id, { resolve, reject });
        connection.send(JSON.stringify({ id, method, params }));
      });
    }

    async function evaluate(expression: string) {
      const reply = await command("Runtime.evaluate", { expression, returnByValue: true });
      if (reply.exceptionDetails) throw new Error(reply.exceptionDetails.text);
      return reply.result?.value;
    }

    const list = 'section#articles ul[aria-label="Articles"]';
    const cards = `${list} > li`;
    const homeUrl = new URL("/", baseUrl).href;
    await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await command("Emulation.setTouchEmulationEnabled", { enabled: true });
    await command("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
    await command("Page.navigate", { url: homeUrl });
    await expect.poll(() => evaluate(`String(location.href === ${JSON.stringify(homeUrl)} && document.readyState !== 'loading')`), { timeout: 15_000 }).toBe("true");

    const count = Number(await evaluate(`String(document.querySelectorAll('${cards}').length)`));
    expect(count, "The live home page must have at least two articles to exercise the carousel").toBeGreaterThan(1);
    expect(await evaluate("String(innerWidth)")).toBe("390");
    expect(await evaluate(`document.querySelector('section#articles [aria-live="polite"]')?.getAttribute('aria-atomic')`)).toBe("true");

    async function expectArticle(index: number) {
      await expect.poll(() => evaluate(`(() => {
        const cards = [...document.querySelectorAll('${cards}')];
        const card = cards[${index}];
        const visible = cards.filter(item => item.checkVisibility({ visibilityProperty: true }));
        if (visible.length === 1 && visible[0] === card) {
          card.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
        const rect = card.getBoundingClientRect();
        return JSON.stringify({
          visible: visible.map(item => cards.indexOf(item) + 1),
          opacity: Number(getComputedStyle(card).opacity),
          inViewport: rect.top >= 0 && rect.bottom <= innerHeight && rect.left >= 0 && rect.right <= innerWidth,
          counter: document.querySelector('section#articles [aria-live="polite"]')?.textContent.replace(/\\s+/g, ' ').trim()
        });
      })()`), { timeout: 4_000, message: `Article ${index + 1} must be the only visible, fully revealed article` }).toBe(JSON.stringify({
        visible: [index + 1],
        opacity: 1,
        inViewport: true,
        counter: `Article ${index + 1} of ${count}`,
      }));
    }

    async function tap(label: "Next article" | "Previous article") {
      const coordinates = await evaluate(`(() => {
        const button = document.querySelector('section#articles button[aria-label="${label}"]');
        button.scrollIntoView({ block: 'center', behavior: 'instant' });
        const rect = button.getBoundingClientRect();
        return JSON.stringify({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
      })()`);
      if (!coordinates) throw new Error(`Missing ${label} button coordinates`);
      // Safety: the evaluated expression above returns the button centre as JSON coordinates.
      const point = JSON.parse(coordinates) as { x: number; y: number };
      await command("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
      await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    }

    await expectArticle(0);
    await tap("Next article");
    await expectArticle(1);
    expect(await evaluate(`(() => {
      const [hidden, visible] = document.querySelectorAll('${cards} h3 a[href]');
      visible.focus();
      if (document.activeElement !== visible) return 'Visible title link did not receive focus';
      hidden.focus();
      return String(document.activeElement === visible);
    })()`), "The hidden title link must not receive focus").toBe("true");
    await tap("Previous article");
    await expectArticle(0);
    await tap("Previous article");
    await expectArticle(count - 1);
    await tap("Next article");
    await expectArticle(0);

    await command("Emulation.setDeviceMetricsOverride", { width: 1024, height: 844, deviceScaleFactor: 1, mobile: false });
    await evaluate(`document.querySelector('${list}').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    const articleLayout = () => evaluate(`(() => {
      const cards = [...document.querySelectorAll('${cards}')];
      const buttons = ['Previous article', 'Next article'].map(label =>
        document.querySelector('section#articles button[aria-label="' + label + '"]'));
      const rects = cards.map(card => card.getBoundingClientRect());
      return JSON.stringify({
        width: innerWidth,
        height: innerHeight,
        visible: cards.filter(card => card.checkVisibility({ visibilityProperty: true, opacityProperty: true })).length,
        buttonsHidden: buttons.every(button => button && button.getClientRects().length === 0),
        columns: new Set(rects.map(rect => rect.left)).size,
        firstRowColumns: new Set(rects.filter(rect => rect.top === rects[0].top).map(rect => rect.left)).size,
        rows: new Set(rects.map(rect => rect.top)).size
      });
    })()`);
    await expect.poll(articleLayout, { timeout: 4_000, message: "Desktop articles must occupy three columns" }).toBe(JSON.stringify({
      width: 1024, height: 844, visible: count, buttonsHidden: true, columns: 3, firstRowColumns: 3, rows: Math.ceil(count / 3),
    }));

    await command("Emulation.setDeviceMetricsOverride", { width: 639, height: 844, deviceScaleFactor: 1, mobile: true });
    await expect.poll(articleLayout, { timeout: 4_000, message: "At 639px the articles must share one cell with only one visible" }).toBe(JSON.stringify({
      width: 639, height: 844, visible: 1, buttonsHidden: false, columns: 1, firstRowColumns: 1, rows: 1,
    }));

    const fallbackUrl = new URL("/?no-js", baseUrl).href;
    await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await command("Emulation.setScriptExecutionDisabled", { value: true });
    await command("Page.navigate", { url: fallbackUrl });
    await expect.poll(() => evaluate(`String(location.href === ${JSON.stringify(fallbackUrl)} && document.readyState === 'complete')`), { timeout: 15_000 }).toBe("true");
    const fallbackLayout = await evaluate(`(() => {
      const cards = [...document.querySelectorAll('${cards}')];
      const rects = cards.map(card => card.getBoundingClientRect());
      const displays = ['Previous article', 'Next article'].map(label => {
        const button = document.querySelector('section#articles button[aria-label="' + label + '"]');
        if (!button) return 'missing';
        for (let element = button; element; element = element.parentElement) {
          if (getComputedStyle(element).display === 'none') return 'none';
        }
        return getComputedStyle(button).display;
      });
      return JSON.stringify({
        width: innerWidth,
        height: innerHeight,
        visibility: cards.map(card => getComputedStyle(card).visibility),
        tops: rects.map(rect => rect.top),
        displays
      });
    })()`);
    if (!fallbackLayout) throw new Error("Chromium did not return the no-JavaScript article layout");
    // Safety: the expression above serializes only the article viewport, positions, and styles.
    const fallback = JSON.parse(fallbackLayout) as { width: number; height: number; visibility: string[]; tops: number[]; displays: string[] };
    expect([fallback.width, fallback.height]).toEqual([390, 844]);
    expect(fallback.visibility).toEqual(Array.from({ length: count }, () => "visible"));
    expect(fallback.tops, "Article tops must increase in DOM order without JavaScript").toEqual([...new Set(fallback.tops)].sort((a, b) => a - b));
    expect(fallback.displays).toEqual(["none", "none"]);
  } finally {
    socket?.close();
    if (browser.pid && browser.exitCode === null && browser.signalCode === null) process.kill(-browser.pid, "SIGTERM");
    await exited;
    await rm(profile, { recursive: true, force: true });
  }
});
