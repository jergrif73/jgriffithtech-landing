// Page-view beacon. Receives {p: path, r: referrer} and increments daily counters in Netlify Blobs.
// No cookies, no IP storage: only path, referrer host and the day.
import { getStore, getDeployStore } from "@netlify/blobs";

const STEP_PAGES = new Set(["/fix-bench"]); // pages that count steps as well as views
const OWN_HOSTS = new Set(["jgriffithtech.com", "www.jgriffithtech.com", "jgriffithtech.netlify.app"]);

function store() {
  const prod = Netlify.context?.deploy?.context === "production";
  return prod ? getStore({ name: "hits", consistency: "strong" }) : getDeployStore({ name: "hits", consistency: "strong" });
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
  if (req.method !== "POST") return new Response(null, { status: 405 });
  let body = {};
  try { body = await req.json(); } catch { return new Response(null, { status: 400 }); }
  let p = typeof body.p === "string" ? body.p : "/";
  if (!p.startsWith("/") || p.length > 200) p = "/";
  p = p.replace(/\.html$/, "").replace(/\/index$/, "/") || "/";
  if (p === "/stats") return new Response(null, { status: 204 });
  // {p, e}: a step someone took on a page (a try, a buy tap). Kept apart so it never adds to page views.
  if (body.e !== undefined) {
    if (typeof body.e !== "string" || !/^[a-z0-9-]{1,40}$/.test(body.e) || !STEP_PAGES.has(p)) return new Response(null, { status: 400 });
    const s = store(), key = "day/" + new Date().toISOString().slice(0, 10);
    const d = (await s.get(key, { type: "json" })) || { total: 0, pages: {}, refs: {}, countries: {}, cities: {} };
    d.events = d.events || {}; const ev = (d.events[p] = d.events[p] || {});
    if (ev[body.e] || Object.keys(ev).length < 60) ev[body.e] = (ev[body.e] || 0) + 1;
    await s.setJSON(key, d);
    return new Response(null, { status: 204 });
  }
  const ref = refHost(body.r);
  const g = context?.geo || {};
  const country = (g.country?.code || "??") + (g.country?.name ? " " + g.country.name : "");
  const city = [g.city, g.subdivision?.name, g.country?.code].filter(Boolean).join(", ") || "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const key = "day/" + day;
  const s = store();
  const d = (await s.get(key, { type: "json" })) || { total: 0, pages: {}, refs: {}, countries: {}, cities: {} };
  d.countries = d.countries || {}; d.cities = d.cities || {};
  d.countries[country] = (d.countries[country] || 0) + 1;
  d.cities[city] = (d.cities[city] || 0) + 1;
  d.total += 1;
  const pg = d.pages[p] || { n: 0, refs: {}, countries: {} };
  pg.n += 1; pg.refs[ref] = (pg.refs[ref] || 0) + 1;
  pg.countries = pg.countries || {}; pg.countries[country] = (pg.countries[country] || 0) + 1; d.pages[p] = pg;
  d.refs[ref] = (d.refs[ref] || 0) + 1;
  await s.setJSON(key, d);
  return new Response(null, { status: 204 });
};

export const config = { path: "/api/hit" };
