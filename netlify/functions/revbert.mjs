// Revbert leaderboard. One board per starting level + command pool, stored in Netlify Blobs,
// one blob per score (see ../lib/score-board.mjs).
// GET  /api/revbert?l=1&p=14            -> { scores: [{ name, score }] } (top 10)
// POST /api/revbert { name, score, l, p } -> same, after inserting
// Stores only the name the player types, the score and the time. No IPs, no cookies.
import { getStore, getDeployStore } from "@netlify/blobs";
import { isNameAllowed } from "../lib/name-filter.mjs";
import { handleBoard } from "../lib/score-board.mjs";

function store() {
  const prod = Netlify.context?.deploy?.context === "production";
  return prod ? getStore({ name: "revbert", consistency: "strong" }) : getDeployStore({ name: "revbert", consistency: "strong" });
}

export default async (req) => handleBoard(req, store(), isNameAllowed);

export const config = { path: "/api/revbert" };
