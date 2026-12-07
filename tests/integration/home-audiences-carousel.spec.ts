import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { expect, it } from "vitest";

it("steps the home audiences carousel on mobile and shows three cards on desktop", async () => {
  const baseUrl = process.env.BASE_URL;
  if (!baseUrl) throw new Error("Set BASE_URL to the running IHSAAN server");
  const profile = await mkdtemp(path.join(tmpdir(), "ihsaan-audiences-"));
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
    const targetResponse = `HTTP ${response.status}, ${response.headers.get("content-type")}, ${body.slice(0, 120)}`;
    expect(response.status, targetResponse).toBe(200);
    expect(response.headers.get("content-type"), targetResponse).toContain("application/json");
    // Safety: the dedicated browser started above serves the local page target list.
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

    const list = "section#audiences ul";
    const previous = 'section#audiences button[aria-label="Previous audience"]';
    const next = 'section#audiences button[aria-label="Next audience"]';
    const links = `${list} > li a[href]`;
    type Bounds = { left: number; right: number; top: number; bottom: number };
    type Snapshot = {
      track: Bounds;
      cards: Bounds[];
      links: Bounds[];
      left: number;
      end: number;
      width: number;
      pageOverflow: number;
      previousDisabled: string | null;
      nextDisabled: string | null;
      focusedLink: number;
      nextFocused: boolean;
    };

    async function snapshot() {
      const value = await evaluate(`(() => {
        const track = document.querySelector('${list}');
        const previous = document.querySelector('${previous}');
        const next = document.querySelector('${next}');
        const cards = [...track.children];
        const links = [...document.querySelectorAll('${links}')];
        const bounds = element => element.getBoundingClientRect().toJSON();
        return JSON.stringify({
          track: bounds(track), cards: cards.map(bounds), links: links.map(bounds),
          left: track.scrollLeft, end: track.scrollWidth - track.clientWidth,
          width: innerWidth, pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          previousDisabled: previous.getAttribute('aria-disabled'), nextDisabled: next.getAttribute('aria-disabled'),
          focusedLink: links.indexOf(document.activeElement), nextFocused: document.activeElement === next
        });
      })()`);
      if (!value) throw new Error("Chromium did not return the audience carousel layout");
      // Safety: the expression above serializes only the carousel geometry and focus state.
      return JSON.parse(value) as Snapshot;
    }

    async function settled(from?: number) {
      let current = await snapshot();
      let stableSamples = 0;
      await expect.poll(async () => {
        const sample = await snapshot();
        stableSamples = sample.left === current.left ? stableSamples + 1 : 0;
        current = sample;
        return stableSamples >= (current.left === from ? 10 : 4);
      }, { interval: 50, timeout: 4_000, message: "Audience carousel scrollLeft must settle" }).toBe(true);
      return current;
    }

    function inside(item: Bounds, track: Bounds) {
      return item.left >= track.left - 2 && item.right <= track.right + 2 &&
        item.top >= track.top - 2 && item.bottom <= track.bottom + 2;
    }

    function aligned(state: Snapshot, index: number, action: string) {
      const offset = state.cards[index].left - state.track.left;
      expect.soft(Math.abs(offset), `${action}: card ${index + 1} offset ${offset}px at scrollLeft ${state.left}px`).toBeLessThanOrEqual(2);
    }

    async function buttonPoint(selector: string) {
      const value = await evaluate(`(() => {
        const button = document.querySelector('${selector}');
        button.scrollIntoView({ block: 'center', behavior: 'instant' });
        const rect = button.getBoundingClientRect();
        return JSON.stringify({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
      })()`);
      if (!value) throw new Error(`Missing button coordinates for ${selector}`);
      // Safety: the expression above returns the button centre as JSON coordinates.
      return JSON.parse(value) as { x: number; y: number };
    }

    async function tap(point: Awaited<ReturnType<typeof buttonPoint>>) {
      await command("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
      await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    }

    async function press(key: "Tab" | "Enter") {
      const params = { key, code: key, windowsVirtualKeyCode: key === "Tab" ? 9 : 13 };
      await command("Input.dispatchKeyEvent", { type: "keyDown", ...params, text: key === "Enter" ? "\r" : "" });
      await command("Input.dispatchKeyEvent", { type: "keyUp", ...params });
    }

    const homeUrl = new URL("/", baseUrl).href;
    await command("Emulation.setDeviceMetricsOverride", { width: 1024, height: 844, deviceScaleFactor: 1, mobile: false });
    await command("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
    await command("Page.navigate", { url: homeUrl });
    await expect.poll(() => evaluate(`String(location.href === ${JSON.stringify(homeUrl)} && document.readyState === 'complete')`), { timeout: 15_000 }).toBe("true");
    const desktop = await settled();
    expect(desktop.cards).toHaveLength(7);
    expect.soft(desktop.width).toBe(1024);
    expect.soft(desktop.pageOverflow, "Desktop horizontal page overflow").toBe(0);
    expect.soft(
      desktop.cards.flatMap((card, index) => inside(card, desktop.track) ? [index + 1] : []),
      `Desktop track horizontally ${desktop.track.left} to ${desktop.track.right}; card intervals ${desktop.cards.map(card => `${card.left} to ${card.right}`).join(", ")}`,
    ).toEqual([1, 2, 3]);

    await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await command("Emulation.setTouchEmulationEnabled", { enabled: true });
    const start = await settled();
    expect.soft(start.width).toBe(390);
    expect.soft(start.previousDisabled).toBe("true");
    aligned(start, 0, "Initial mobile layout");
    expect.soft(Math.abs((start.cards[0].right - start.cards[0].left) - (start.track.right - start.track.left) * 0.84)).toBeLessThanOrEqual(2);

    const nextPoint = await buttonPoint(next);
    await tap(nextPoint);
    const second = await settled(start.left);
    aligned(second, 1, "One Next tap");
    expect.soft(second.previousDisabled).not.toBe("true");

    await tap(nextPoint);
    await delay(50);
    await tap(nextPoint);
    let state = await settled(second.left);
    aligned(state, 3, "Two Next taps 50ms apart");

    await evaluate(`document.querySelector('${next}').focus({ preventScroll: true })`);
    expect.soft((await snapshot()).nextFocused, "Next must have keyboard focus before stepping to the end").toBe(true);
    for (let step = 0; step < start.cards.length && state.nextDisabled !== "true"; step++) {
      await press("Enter");
      state = await settled(state.left);
    }
    const lastIndex = start.cards.length - 1;
    expect.soft(state.nextDisabled, `Next at scrollLeft ${state.left}px of ${state.end}px`).toBe("true");
    expect.soft(inside(state.cards[lastIndex], state.track), `Last card ${JSON.stringify(state.cards[lastIndex])} inside track ${JSON.stringify(state.track)}`).toBe(true);
    expect.soft(state.nextFocused, "Next must retain focus when it becomes aria-disabled").toBe(true);
    await press("Enter");
    expect.soft((await settled()).left, "Activating aria-disabled Next must not move the carousel").toBe(state.left);

    const previousPoint = await buttonPoint(previous);
    await tap(previousPoint);
    const penultimate = await settled(state.left);
    const penultimateTarget = Math.min(penultimate.end, penultimate.left + penultimate.cards[lastIndex - 1].left - penultimate.track.left);
    expect(Math.abs(penultimate.left - penultimateTarget), `Before the rapid taps: second-to-last card target ${penultimateTarget}px, scrollLeft ${penultimate.left}px`).toBeLessThanOrEqual(2);

    const endNextPoint = await buttonPoint(next);
    await tap(endNextPoint);
    await delay(50);
    expect((await snapshot()).nextDisabled, "The second Next tap must arrive before the carousel reaches the end").not.toBe("true");
    await tap(endNextPoint);
    const afterDoubleNext = await settled(penultimate.left);
    expect.soft(Math.abs(afterDoubleNext.left - afterDoubleNext.end), `Two rapid Next taps must stop at max scroll: scrollLeft ${afterDoubleNext.left}px, max ${afterDoubleNext.end}px`).toBeLessThanOrEqual(2);
    await tap(previousPoint);
    const afterPrevious = await settled(afterDoubleNext.left);
    expect.soft(Math.abs(afterPrevious.left - penultimateTarget), `One Previous after the rapid Next taps: expected ${penultimateTarget}px, observed ${afterPrevious.left}px (max ${afterPrevious.end}px)`).toBeLessThanOrEqual(2);

    await evaluate(`document.querySelectorAll('${links}')[${lastIndex - 1}].focus({ preventScroll: true })`);
    const beforeTab = await settled();
    expect.soft(beforeTab.focusedLink, "Tab must start on the previous card's link").toBe(lastIndex - 1);
    expect.soft(beforeTab.cards[lastIndex].right - beforeTab.track.right, "The target card must be clipped before Tab").toBeGreaterThan(2);
    await press("Tab");
    const afterTab = await settled(beforeTab.left);
    expect.soft(afterTab.focusedLink).toBe(lastIndex);
    expect.soft(inside(afterTab.cards[lastIndex], afterTab.track), `Tab must reveal the whole card; card ${JSON.stringify(afterTab.cards[lastIndex])}, track ${JSON.stringify(afterTab.track)}`).toBe(true);
    expect.soft(inside(afterTab.links[lastIndex], afterTab.track), `Tab must reveal the whole link; link ${JSON.stringify(afterTab.links[lastIndex])}, track ${JSON.stringify(afterTab.track)}`).toBe(true);
  } finally {
    socket?.close();
    if (browser.pid && browser.exitCode === null && browser.signalCode === null) process.kill(-browser.pid, "SIGTERM");
    await exited;
    await rm(profile, { recursive: true, force: true });
  }
});
