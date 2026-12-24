// Leaderboard storage shared by Revtris and Revbert (Netlify Blobs).
// Each score is its own blob whose key carries everything the board shows:
//   scores/L1_P14/<10,000,000 - score, 8 digits>-<time, 13 digits>-<name as hex>-<id>
// (id: random for a new post, m<position> for a migrated entry)
// so two scores posted at the same moment never overwrite each other, and a board
// is one list call with no reads. Scores ranked below KEEP are pruned after a post.
//
// Older boards were one JSON list per board at board/L<l>_P<p>. The first request to
// a board copies that list into per-score blobs (keys are built from the entry, so a
// repeat copy writes the same keys) and sets migrated/L<l>_P<p>. The old list is left
// in place as a backup.

import { randomUUID } from "node:crypto";

const LEVELS = new Set([1, 5, 10]);
const POOLS = new Set([14, 20, 30, 40]);
const KEEP = 50;
const PRUNE_AT = 70;
const SHOW = 10;
const MAX_SCORE = 10000000;

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

const hex = s => Buffer.from(s, "utf8").toString("hex");
const unhex = h => Buffer.from(h, "hex").toString("utf8");

const keyFor = (board, { name, score, t }, id) =>
  `scores/${board}/${String(MAX_SCORE - score).padStart(8, "0")}-${String(t).padStart(13, "0")}-${hex(name)}-${id}`;

function parse(key) {
  const m = /\/(\d{8})-(\d{13})-([0-9a-f]+)-[0-9a-z]+$/.exec(key);
  if (!m) return null;
  return { key, score: MAX_SCORE - Number(m[1]), t: Number(m[2]), name: unhex(m[3]) };
}

async function migrate(store, board) {
  const mark = `migrated/${board}`;
  if (await store.get(mark)) return;
  const old = (await store.get(`board/${board}`, { type: "json" })) || [];
  const ok = e => e && typeof e.name === "string" && e.name && Number.isInteger(e.score) && e.score >= 0 && e.score <= MAX_SCORE;
  // The id is the entry's place in the old list, so a repeat copy writes the same keys
  // and identical old entries stay separate.
  await Promise.all(old.map((e, i) => {
    if (!ok(e)) return null;
    const entry = { name: e.name, score: e.score, t: Number.isInteger(e.t) && e.t >= 0 ? e.t : 0 };
    return store.setJSON(keyFor(board, entry, "m" + i), entry);
  }));
  await store.set(mark, String(Date.now()));
}

async function ranked(store, board) {
  const { blobs } = await store.list({ prefix: `scores/${board}/` });
  return blobs.map(b => parse(b.key)).filter(Boolean).sort((a, b) => b.score - a.score || a.t - b.t);
}

// GET ?l=1&p=14 -> { scores: [{ name, score }] } (top 10); POST { name, score, l, p } -> same, after inserting.
export async function handleBoard(req, store, isNameAllowed) {
  const url = new URL(req.url);
  let body = {};
  if (req.method === "POST") {
    try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  } else if (req.method !== "GET") {
    return new Response(null, { status: 405 });
  }

  const l = parseInt(body.l ?? url.searchParams.get("l"), 10);
  const p = parseInt(body.p ?? url.searchParams.get("p"), 10);
  if (!LEVELS.has(l) || !POOLS.has(p)) return json({ error: "unknown board" }, 400);
  const board = `L${l}_P${p}`;

  await migrate(store, board);

  if (req.method === "POST") {
    const name = String(body.name || "").trim().toUpperCase().slice(0, 10);
    const score = Number(body.score);
    if (!isNameAllowed(name)) return json({ error: "name" }, 400);
    if (!Number.isInteger(score) || score < 0 || score > MAX_SCORE) return json({ error: "score" }, 400);
    const entry = { name, score, t: Date.now() };
    await store.setJSON(keyFor(board, entry, randomUUID().replace(/-/g, "").slice(0, 12)), entry);
  }

  const list = await ranked(store, board);
  if (req.method === "POST" && list.length > PRUNE_AT) {
    // Only scores already off the kept board go; a new post can only push them lower.
    await Promise.all(list.slice(KEEP).map(e => store.delete(e.key)));
  }
  return json({ scores: list.slice(0, SHOW).map(({ name, score }) => ({ name, score })) });
}
