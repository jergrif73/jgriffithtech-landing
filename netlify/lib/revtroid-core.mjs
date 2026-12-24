// RevTroid leaderboard logic, shared by the Netlify Function and the local dev server.
// One board per speed + command pool. Stores only the typed name, score, wave and time.
// No IPs, no cookies.

export const SPEEDS = new Set([1, 5, 10]);
export const POOLS = new Set(["core", "full"]);
const KEEP = 50;
const SHOW = 10;
const MAX_SCORE = 10000000;

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

// store: { get(key, { type: "json" }), setJSON(key, value) } (Netlify Blobs or an in-memory stand-in)
export async function handle(req, store, isNameAllowed) {
  const url = new URL(req.url);
  let body = {};
  if (req.method === "POST") {
    try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  } else if (req.method !== "GET") {
    return new Response(null, { status: 405 });
  }

  const s = parseInt(body.s ?? url.searchParams.get("s"), 10);
  const p = String(body.p ?? url.searchParams.get("p") ?? "");
  if (!SPEEDS.has(s) || !POOLS.has(p)) return json({ error: "unknown board" }, 400);

  const key = `board/S${s}_${p}`;
  let list = (await store.get(key, { type: "json" })) || [];

  if (req.method === "POST") {
    const name = String(body.name || "").trim().toUpperCase().slice(0, 10);
    const score = Number(body.score);
    let wave = parseInt(body.wave, 10);
    if (!Number.isInteger(wave)) wave = 1;
    wave = Math.min(999, Math.max(1, wave));
    if (!/^[A-Z0-9 ]{3,10}$/.test(name) || !isNameAllowed(name)) return json({ error: "name" }, 400);
    if (!Number.isInteger(score) || score < 0 || score > MAX_SCORE) return json({ error: "score" }, 400);
    list.push({ name, score, wave, t: Date.now() });
    list.sort((a, b) => b.score - a.score || a.t - b.t);
    list = list.slice(0, KEEP);
    await store.setJSON(key, list);
  }

  return json({ scores: list.slice(0, SHOW).map(({ name, score, wave }) => ({ name, score, wave })) });
}
