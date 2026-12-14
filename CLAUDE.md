# Crystal Refinishing — crystalrefinishing.com

Marketing site + lead admin for a bathtub/bathroom surface refinishing business in Austin, TX.
Originally generated in Google AI Studio; now maintained with Claude Code.

## Stack
- React 19 + TypeScript + Vite 8 + Tailwind CSS 4, `motion`, `lucide-react`
- Firebase (Auth with Google sign-in, Firestore `leads` collection) — config in `firebase-applet-config.json`, init in `src/firebase.ts`. Admin access is limited to `AUTHORIZED_ADMIN_EMAIL` (`src/adminConfig.ts`); rules in `firestore.rules`. Firebase is loaded on demand (dynamic `import()` in `AdminContext.tsx`) so it stays out of the main bundle: Firestore loads after first paint, Auth (`src/firebaseAuth.ts`) only on `/admin`. Do not import `src/firebase.ts` or `firebase/*` statically from site code.
- Lead forms submit to **Netlify Forms** (`free-estimate`, `property-management`; hidden form definitions in `index.html` must match the fields sent from `LeadCaptureForm.tsx` / `PropertyManagementSection.tsx`) and to Firestore.
- `@google/genai` is a leftover dependency from AI Studio — not used in `src/`.

## Hosting
- GitHub Pages, built and published by `.github/workflows/deploy.yml` on every push to `main` (Bun install + `vite build` → `dist`). Moved off Netlify in Dec 2026 because the free plan paused deploys. DNS stays at Squarespace (apex A records → GitHub Pages, `www` CNAME → akbar7887.github.io); MX/SPF/Google verification TXT records there must be kept.
- No SPA fallback on GitHub Pages: every route has its own `<page>.html` (see SEO below); unknown URLs get `404.html`.
- Static hosting only: `server.ts` (Express + `/api/leads`, `.data/leads.json`) runs only in local dev. Firestore is the real lead store.
- Website inquiries: saved to Firestore and emailed to the owner via Web3Forms (`LEAD_EMAIL_ACCESS_KEY` in `content.ts`, `src/utils/leadEmail.ts`). A submission succeeds if either channel works.
- `netlify.toml` is a leftover from Netlify hosting.
- `bun.lock` is the lockfile CI uses. Don't commit a `package-lock.json`.

## Commands
- Local install: `npm install --legacy-peer-deps --no-package-lock` (esbuild peer conflict between vite 8 and the pinned `esbuild@^0.25`).
- `npm run dev` — dev server on http://localhost:3000
- `npm run build` — production build to `dist/`
- `npm run lint` — `tsc --noEmit`

## Layout
- `src/App.tsx` — page composition; routes in `src/utils/routes.ts` (path-based single page app)
- `src/components/` — page sections; `src/components/admin/` — admin portal (leads, gallery manager)
- `src/data/content.ts` — business text content (services, prices, FAQ, contact info) — most content edits happen here
- `src/context/AdminContext.tsx` — admin state, Firestore lead sync
- Images: `src/assets/images/`, `public/assets/aistudio/`

## SEO
- Pages are prerendered: the `perPageHtml` plugin in `vite.config.ts` builds `src/entry-server.tsx` for Node and puts each page's rendered HTML into `#root`; `src/main.tsx` hydrates it. Code that runs during render must not touch `window`/`localStorage` without a `typeof window` guard (effects are fine). Prerendered text comes from `content.ts` defaults, not admin edits saved in Firestore.
- Each page has exactly one H1 (Hero on `/`, the section heading elsewhere; `WhyChooseUs` takes `asPage`). `/services` is left out of the sitemap on purpose: its canonical is `/pricing`.
- Per-page title/description/canonical live in `src/utils/routes.ts`; at build, the `perPageHtml` plugin in `vite.config.ts` writes `dist/<page>.html` for each route (not `<page>/index.html`, which Netlify 301-redirects to a trailing slash). A new page must be added to `VALID_PATHS`, `PAGE_TITLES`, `PAGE_DESCRIPTIONS` and `public/sitemap.xml`.
- Business address in the JSON-LD (`index.html`) is ZIP-level only (78729, matching the Google Business profile). Never publish the street address — it is the owner's home.

## Content rules
- Only real material: no invented reviews, AI-generated "after" photos in the gallery, made-up neighborhoods, stats or certifications. Gallery photos must be the owner's own work.
- Reviews come from the Google Business profile (`GOOGLE_REVIEWS_URL` in `content.ts`); paste real ones into `REVIEWS` in `TestimonialsSection.tsx`.
- When changing default gallery/pricing/settings data, bump the version key in `AdminContext.tsx` so visitors' cached copies (localStorage) refresh.

## Workflow
Every push to `main` goes live on crystalrefinishing.com. Run `npm run build` before pushing, and only push after the owner approves the change.
