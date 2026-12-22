// Download counter. /dl/<file>.zip counts one download, then redirects to /downloads/<file>.zip.
// Like the page-view beacon: no cookies, no IP stored; only the file, the time, the referrer host, the country
// and a short browser label ("Chrome 142 on Windows", never the full user-agent string).
// Counts are kept per day under "dl/YYYY-MM-DD" in the same "hits" store, so /api/stats can add them up.
// Each day also has a "log" with one entry per download: t (UTC time), f (file), r (referrer), c (country), b (browser).
import { getStore, getDeployStore } from "@netlify/blobs";

const SAFE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.zip$/;
// Link checkers, crawlers and scripted fetches (including my own release checks) aren't people downloading.
const NOT_A_PERSON = /bot|crawl|spider|slurp|preview|facebookexternalhit|curl|wget|python|httpclient|headless|powershell|go-http|java\//i;
const OWN_HOSTS = new Set(["jgriffithtech.com", "www.jgriffithtech.com", "jgriffithtech.netlify.app"]);

function store() {
  const prod = Netlify.context?.deploy?.context === "production";
  return prod ? getStore({ name: "hits", consistency: "strong" }) : getDeployStore({ name: "hits", consistency: "strong" });
}

const LOG_MAX = 500; // entries per day, so a flood can't grow the day's record without limit; the counts keep going

// A short label from the user-agent. Order matters: Edge and Opera also say Chrome, and Chrome also says Safari.
export function browserLabel(ua) {
  const own = ua.match(/^JGT-Navisworks-Tools\/([\d.]{1,20})/);
  if (own) return "JGT updater " + own[1];
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS"
    : /CrOS/.test(ua) ? "ChromeOS" : /Mac OS X|Macintosh/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "";
  const kinds = [["Edge", /Edg(?:e|A|iOS)?\/(\d+)/], ["Opera", /OPR\/(\d+)/], ["Samsung Internet", /SamsungBrowser\/(\d+)/],
    ["Firefox", /(?:Firefox|FxiOS)\/(\d+)/], ["Chrome", /(?:Chrome|CriOS)\/(\d+)/], ["Safari", /Version\/(\d+).*Safari\//]];
  for (const [name, re] of kinds) {
    const m = ua.match(re);
    if (m) return `${name} ${m[1].slice(0, 4)}${os ? " on " + os : ""}`;
  }
  return "Other" + (os ? " on " + os : "");
}

function refHost(r) {
  if (!r) return "direct";
  try {
    const h = new URL(r).hostname.replace(/^www\./, "");
    if (OWN_HOSTS.has(h) || OWN_HOSTS.has("www." + h)) return "internal";
    return h.slice(0, 80);
  } catch {
    return "direct";
  }
}

export default async (req, context) => {
  const url = new URL(req.url);
  let file = "";
  try { file = decodeURIComponent(url.pathname.replace(/^\/dl\//, "")); } catch { /* bad escape */ }
  if (!SAFE.test(file)) return new Response("Not found", { status: 404 });
  const target = new URL("/downloads/" + file, url);

  // Only count files that exist, so a mistyped link doesn't add a row.
  const head = await fetch(target, { method: "HEAD" }).catch(() => null);
  if (!head || !head.ok) return new Response("Not found", { status: 404 });

  const ua = req.headers.get("user-agent") || "";
  if (req.method === "GET" && ua && !NOT_A_PERSON.test(ua)) {
    try {
      const g = context?.geo || {};
      const country = (g.country?.code || "??") + (g.country?.name ? " " + g.country.name : "");
      const ref = refHost(req.headers.get("referer"));
      const now = new Date().toISOString();
      const key = "dl/" + now.slice(0, 10);
      const s = store();
      const d = (await s.get(key, { type: "json" })) || { total: 0, files: {} };
      d.total += 1;
      const f = d.files[file] || { n: 0, refs: {}, countries: {} };
      f.n += 1;
      f.refs[ref] = (f.refs[ref] || 0) + 1;
      f.countries[country] = (f.countries[country] || 0) + 1;
      d.files[file] = f;
      d.log = d.log || []; // days before the log was added have counts only
      if (d.log.length < LOG_MAX) d.log.push({ t: now, f: file, r: ref, c: country, b: browserLabel(ua) });
      await s.setJSON(key, d);
    } catch { /* a counting failure never blocks the download */ }
  }
  return new Response(null, { status: 302, headers: { Location: target.pathname, "Cache-Control": "no-store" } });
};

export const config = { path: "/dl/*" };
