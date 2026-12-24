// RevTroid leaderboard. One board per speed + command pool, stored in Netlify Blobs.
// GET  /api/revtroid?s=1&p=core               -> { scores: [{ name, score, wave }] } (top 10)
// POST /api/revtroid { name, score, wave, s, p } -> same, after inserting
// Stores only the name the player types, the score, the wave and the time. No IPs, no cookies.
import { getStore, getDeployStore } from "@netlify/blobs";
import { isNameAllowed } from "../lib/name-filter.mjs";
import { handle } from "../lib/revtroid-core.mjs";

function store() {
  const prod = Netlify.context?.deploy?.context === "production";
  return prod ? getStore({ name: "revtroid", consistency: "strong" }) : getDeployStore({ name: "revtroid", consistency: "strong" });
}

export default async (req) => handle(req, store(), isNameAllowed);

export const config = { path: "/api/revtroid" };
