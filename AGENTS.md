# AGENTS.md

Instructions for Codex (and any agent that reads AGENTS.md). Claude Code reads CLAUDE.md; this file points Codex at the same rules so there is one source of truth.

There is no CLAUDE.md here yet. Project context is in the hub's `areas/landing.md`. Shared rules for all of Jeremiah's tools live in the private hub `jergrif73/claude-hub` (`BOOT.md`; on Revit Dev, `C:\Users\jergr\claude-hub\BOOT.md`).

## Working here

- Codex works only on a branch named `codex/<topic>`, never on main. Claude reviews the diff, runs the tests and ships it.
- No em dashes anywhere you write (code comments, docs, UI text, commit messages). Use commas, periods or parentheses.
- Stage files by explicit path. Never `git add .` or `git commit -a`.
- Done means it worked where it lives (the test command in CLAUDE.md, or Revit, Chrome or the phone), not that it compiled.

## Code Review Rules

### Client content
Flag as P1 any client or employer content added to the repo: company, project, person or place names, real file names, real element IDs. Why: this code is sold or public, and the owner's day-job and client work must never appear in it. Safe path: neutral stand-ins such as 1234567 or "Building-A-PIPE.rvt".

### Public site
Flag em dashes in page text, any secret or key in `netlify/` functions or front-end code, and broken links to `downloads/` or product pages. Why: this is the public storefront; anything in it is readable by anyone.
