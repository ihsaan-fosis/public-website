#!/usr/bin/env node
// Notify IndexNow participants (Bing, Yandex, ...) that URLs changed.
// Dependency-free: Node/Bun standard library only. The key is public by design
// (served at https://ihsaan.network/<key>.txt); never add a secret here.
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const HOST = "ihsaan.network";
export const ORIGIN = `https://${HOST}`;

const ENDPOINT = "https://api.indexnow.org/indexnow";
const DEFAULT_SITEMAP_URL = `${ORIGIN}/sitemap.xml`;
const BATCH_SIZE = 10000;
const KEY_FILE_PATTERN = /^([a-f0-9]{32})\.txt$/;
const APEX_URL = `${ORIGIN}/`;

function decodeXml(text) {
  return text
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&amp;", "&");
}

/** Values of every <loc> element in a sitemap document. */
export function locs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) =>
    decodeXml(match[1].trim()),
  );
}

/** Same-host https URLs only, deduplicated, first-seen order preserved. */
export function sameHostHttpsUrls(urls) {
  const seen = new Set();
  const result = [];
  for (const candidate of urls) {
    let parsed;
    try {
      parsed = new URL(candidate);
    } catch {
      continue;
    }
    if (parsed.protocol !== "https:" || parsed.hostname !== HOST) continue;
    if (seen.has(candidate)) continue;
    seen.add(candidate);
    result.push(candidate);
  }
  return result;
}

export function batchesOf(urls, size = BATCH_SIZE) {
  const batches = [];
  for (let i = 0; i < urls.length; i += size) batches.push(urls.slice(i, i + size));
  return batches;
}

async function resolveKey(publicDir) {
  const entries = await readdir(publicDir);
  const matches = entries
    .map((name) => KEY_FILE_PATTERN.exec(name))
    .filter(Boolean)
    .map((match) => match[1]);
  if (matches.length !== 1) {
    throw new Error(
      `expected exactly one IndexNow key file (public/<32-hex>.txt), found ${matches.length}`,
    );
  }
  const key = matches[0];
  const content = await readFile(join(publicDir, `${key}.txt`), "utf8");
  if (content.trim() !== key) {
    throw new Error(`public/${key}.txt content does not match its key filename`);
  }
  return key;
}

async function fetchText(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`GET ${url} returned ${response.status}`);
  return response.text();
}

async function collectUrls(options) {
  try {
    const xml = options.sitemapFile
      ? await readFile(options.sitemapFile, "utf8")
      : await fetchText(options.sitemapUrl);
    let urls = locs(xml);
    if (xml.includes("<sitemapindex")) {
      // One level of sitemap index: follow same-host child sitemaps, keeping
      // URLs from children that load even if another child fails.
      const children = sameHostHttpsUrls(urls);
      urls = [];
      for (const child of children) {
        try {
          urls.push(...locs(await fetchText(child)));
        } catch (error) {
          const reason = error instanceof Error ? error.message : String(error);
          console.error(`indexnow: skipping child sitemap ${child} (${reason})`);
        }
      }
    }
    const filtered = sameHostHttpsUrls(urls);
    if (filtered.length > 0) return { urls: filtered, source: "sitemap" };
    console.error("indexnow: sitemap yielded no same-host https URLs; falling back to apex");
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.error(`indexnow: could not load sitemap (${reason}); falling back to apex`);
  }
  return { urls: [APEX_URL], source: "apex fallback (sitemap unavailable)" };
}

function parseArgs(argv) {
  const options = {
    dryRun: false,
    tolerateFailure: false,
    sitemapUrl: DEFAULT_SITEMAP_URL,
    sitemapFile: null,
  };
  // A value option must be given a real value: reject a missing value and any
  // following option token, so e.g. `--sitemap-file --dry-run` can never be
  // misread as a file path and silently turn a dry run into a real submission.
  const valueAt = (flag, inline, index) => {
    if (inline !== undefined) {
      if (!inline) throw new Error(`${flag} needs a value`);
      return [inline, index];
    }
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) throw new Error(`${flag} needs a value`);
    return [next, index + 1];
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--tolerate-failure") options.tolerateFailure = true;
    else if (arg === "--sitemap-url") [options.sitemapUrl, i] = valueAt("--sitemap-url", undefined, i);
    else if (arg.startsWith("--sitemap-url="))
      [options.sitemapUrl] = valueAt("--sitemap-url", arg.slice("--sitemap-url=".length), i);
    else if (arg === "--sitemap-file") [options.sitemapFile, i] = valueAt("--sitemap-file", undefined, i);
    else if (arg.startsWith("--sitemap-file="))
      [options.sitemapFile] = valueAt("--sitemap-file", arg.slice("--sitemap-file=".length), i);
    else if (arg === "--help" || arg === "-h") options.help = true;
    else throw new Error(`unknown argument: ${arg}`);
  }
  return options;
}

const HELP = `Usage: bun run indexnow [-- --dry-run] [-- --tolerate-failure]
       [-- --sitemap-url <url>] [-- --sitemap-file <path>]

POSTs the URLs in ${DEFAULT_SITEMAP_URL} (same-host https only) to IndexNow.
--dry-run           print what would be sent, without sending
--tolerate-failure  warn and exit 0 on failure (used by the deploy workflow;
                    a standalone run exits non-zero on failure)`;

export async function main(argv = process.argv.slice(2)) {
  let options;
  try {
    options = parseArgs(argv);
  } catch (error) {
    console.error(`indexnow: ${error instanceof Error ? error.message : String(error)}`);
    console.error(HELP);
    return 1;
  }
  if (options.help) {
    console.log(HELP);
    return 0;
  }

  try {
    const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
    const key = await resolveKey(join(repoRoot, "public"));
    const { urls, source } = await collectUrls(options);
    const batches = batchesOf(urls);
    const keyLocation = `${ORIGIN}/${key}.txt`;
    const payloads = batches.map((urlList) => ({ host: HOST, key, keyLocation, urlList }));

    if (options.dryRun) {
      console.log(
        JSON.stringify(
          { dryRun: true, source, host: HOST, keyLocation, urlCount: urls.length, payloads },
          null,
          2,
        ),
      );
      return 0;
    }

    for (const payload of payloads) {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) {
        const body = (await response.text()).slice(0, 500);
        throw new Error(
          `IndexNow submission failed with ${response.status}${body ? `: ${body}` : ""}`,
        );
      }
      console.log(
        `indexnow: submitted ${payload.urlList.length} URL(s) (${source}) -> ${response.status}`,
      );
    }
    return 0;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.error(`indexnow: warning: ${reason}`);
    // Standalone runs surface failures; --tolerate-failure (deploy wiring) never fails the deploy.
    return options.tolerateFailure ? 0 : 1;
  }
}

const invokedAsScript =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedAsScript) {
  process.exitCode = await main();
}
