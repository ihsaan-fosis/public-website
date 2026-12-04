import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";

// Use Chromium's built-in protocol so this real-browser regression needs no browser-runner dependency.
// Set CHROMIUM_EXECUTABLE outside macOS, and BASE_URL to an already running local server.
it("keeps mobile volunteer cards visible through next, previous and wraparound navigation", async () => {
  const baseUrl = process.env.BASE_URL;
  if (!baseUrl) throw new Error("Set BASE_URL to the running IHSAAN server");
  const profile = await mkdtemp(path.join(tmpdir(), "ihsaan-carousel-"));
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
    // Safety: these are page targets returned by the Chromium process started above.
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
      const reply = await command("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (reply.exceptionDetails) throw new Error(reply.exceptionDetails.text);
      return reply.result?.value;
    }

    await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await command("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
    await command("Page.navigate", { url: new URL("/", baseUrl).href });
    await expect.poll(() => evaluate(`String(!!document.querySelector('ul[aria-label="Open volunteer roles"]'))`), { timeout: 15_000 }).toBe("true");
    await evaluate(`document.querySelector('ul[aria-label="Open volunteer roles"]').scrollIntoView({block: 'center', behavior: 'instant'}); 'scrolled'`);

    const count = Number(await evaluate(`String(document.querySelectorAll('ul[aria-label="Open volunteer roles"] > li').length)`));
    expect(count, "The live home page must provide multiple volunteer roles").toBeGreaterThan(1);

    async function expectCard(index: number) {
      await expect.poll(() => evaluate(`(() => {
        const list = document.querySelector('ul[aria-label="Open volunteer roles"]');
        const cards = [...list.children];
        const card = cards[${index}];
        const style = getComputedStyle(card);
        const rect = card.getBoundingClientRect();
        const visibleCards = cards.filter(item => {
          const css = getComputedStyle(item);
          return css.visibility === 'visible' && css.display !== 'none' && Number(css.opacity) === 1;
        });
        return JSON.stringify({
          opacity: Number(style.opacity),
          visibility: style.visibility,
          settled: card.getAnimations().every(animation => animation.playState !== 'running'),
          inViewport: rect.top >= 0 && rect.bottom <= innerHeight,
          visibleCards: visibleCards.length,
          shown: visibleCards[0] === card,
          counter: list.parentElement.querySelector('[aria-live="polite"]').textContent.replace(/\\s+/g, ' ').trim()
        });
      })()`), { timeout: 4_000, message: `Role ${index + 1} must remain visibly revealed after navigation` }).toBe(JSON.stringify({
        opacity: 1,
        visibility: "visible",
        settled: true,
        inViewport: true,
        visibleCards: 1,
        shown: true,
        counter: `Role ${index + 1} of ${count}`,
      }));
    }

    async function tap(label: string) {
      const coordinates = await evaluate(`(() => {
        const button = document.querySelector('button[aria-label="${label}"]');
        const rect = button.getBoundingClientRect();
        return JSON.stringify({x: rect.x + rect.width / 2, y: rect.y + rect.height / 2});
      })()`);
      if (!coordinates) throw new Error(`Missing ${label} button coordinates`);
      // Safety: the evaluated expression above returns the button centre as JSON coordinates.
      const point = JSON.parse(coordinates) as { x: number; y: number };
      await command("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
      await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    }

    await expectCard(0);
    await tap("Next role");
    await expectCard(1);
    await tap("Previous role");
    await expectCard(0);
    await tap("Previous role");
    await expectCard(count - 1);
    await tap("Next role");
    await expectCard(0);
  } finally {
    socket?.close();
    if (browser.pid && browser.exitCode === null && browser.signalCode === null) process.kill(-browser.pid, "SIGTERM");
    await exited;
    await rm(profile, { recursive: true, force: true });
  }
});
