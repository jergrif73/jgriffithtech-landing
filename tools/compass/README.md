# Detailer's Compass (free web app)

Source for the free Compass at jgriffithtech.com/compass/app.

- `src/app.jsx` is the app (React 18, classic runtime, `React` and `ReactDOM` globals).
- `npm install && npm run build` writes `/assets/compass/` (app.js, app.css, vendor React).
- Commit the built files; Netlify serves the repo root with no build step.
- Tailwind `blue` is remapped to the site gold in `tailwind.config.cjs`.
- The skill list (`SKILLS_LIST`) is shared with the Detailer's Playbook; keep them in sync.
- Generic content only: no employer, client or project names.
