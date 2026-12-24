// RevTroid leaderboard logic, shared by the Netlify Function and the local dev server.
// One board per speed + command pool. Stores only the typed name, score, wave and time.
// No IPs, no cookies.
//
// Each score is its own blob whose key carries everything the board shows:
//   S1_core/<10,000,000 - score, 8 digits>-<time, 13 digits>-<wave>-<name, spaces as _>-<random id>
// (the id keeps two equal scores posted in the same millisecond apart; keys from before
// 2026-12-24 have no id and still read)
// so two scores posted at the same moment never overwrite each other, and the board
// is one list call with no reads. Scores ranked below KEEP are pruned after a post.

import { randomUUID } from "node:crypto";

export const SPEEDS = new Set([1, 5, 10]);
export const POOLS = new Set(["core", "full"]);
const KEEP = 50;
const PRUNE_AT = 70;
const SHOW = 10;
const MAX_SCORE = 10000000;

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

const keyFor = (board, { name, score, wave, t }) =>
  `${board}/${String(MAX_SCORE - score).padStart(8, "0")}-${String(t).padStart(13, "0")}-${wave}-${name.replace(/ /g, "_")}-${randomUUID().replace(/-/g, "").slice(0, 12)}`;

function parse(key) {
  const m = /\/(\d{8})-(\d{13})-(\d{1,3})-([A-Z0-9_]{3,10})(?:-[0-9a-f]+)?$/.exec(key);
  if (!m) return null;
  return { key, score: MAX_SCORE - Number(m[1]), t: Number(m[2]), wave: Number(m[3]), name: m[4].replace(/_/g, " ") };
}

async function ranked(store, board) {
  const { blobs } = await store.list({ prefix: board + "/" });
  return blobs.map(b => parse(b.key)).filter(Boolean).sort((a, b) => b.score - a.score || a.t - b.t);
}

// store: { list({ prefix }), setJSON(key, value), delete(key) } (Netlify Blobs or an in-memory stand-in)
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
  const board = `S${s}_${p}`;

  if (req.method === "POST") {
    const name = String(body.name || "").trim().toUpperCase().slice(0, 10);
    const score = Number(body.score);
    let wave = parseInt(body.wave, 10);
    if (!Number.isInteger(wave)) wave = 1;
    wave = Math.min(999, Math.max(1, wave));
    if (!/^[A-Z0-9 ]{3,10}$/.test(name) || !/[A-Z0-9]/.test(name) || !isNameAllowed(name)) return json({ error: "name" }, 400);
    if (!Number.isInteger(score) || score < 0 || score > MAX_SCORE) return json({ error: "score" }, 400);
    const entry = { name, score, wave, t: Date.now() };
    await store.setJSON(keyFor(board, entry), entry);
  }

  const list = await ranked(store, board);
  if (req.method === "POST" && list.length > PRUNE_AT) {
    // Only scores already off the kept board go; a new post can only push them lower.
    await Promise.all(list.slice(KEEP).map(e => store.delete(e.key)));
  }
  return json({ scores: list.slice(0, SHOW).map(({ name, score, wave }) => ({ name, score, wave })) });
}
