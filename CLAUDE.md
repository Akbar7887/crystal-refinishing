# Crystal Refinishing — crystalrefinishing.com

Marketing site + lead admin for a bathtub/bathroom surface refinishing business in Austin, TX.
Originally generated in Google AI Studio; now maintained with Claude Code.

## Stack
- React 19 + TypeScript + Vite 8 + Tailwind CSS 4, `motion`, `lucide-react`
- Firebase (Auth with Google sign-in, Firestore `leads` collection) — config in `firebase-applet-config.json`, init in `src/firebase.ts`. Admin access is limited to `AUTHORIZED_ADMIN_EMAIL`; rules in `firestore.rules`.
- Lead forms submit to **Netlify Forms** (`free-estimate`, `property-management`; hidden form definitions in `index.html` must match the fields sent from `LeadCaptureForm.tsx` / `PropertyManagementSection.tsx`) and to Firestore.
- `@google/genai` is a leftover dependency from AI Studio — not used in `src/`.

## Hosting
- Netlify, auto-deploys from `main` on GitHub (`netlify.toml`: `npm run build` → `dist`, SPA redirect).
- Netlify is static: `server.ts` (Express + `/api/leads` backed by `.data/leads.json`) only runs in local dev (`npm run dev`); in production those calls are not served. Firestore is the real lead store.
- `bun.lock` is the lockfile Netlify uses. Don't commit a `package-lock.json`.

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
- Per-page title/description/canonical live in `src/utils/routes.ts`; at build, the `perPageHtml` plugin in `vite.config.ts` writes `dist/<page>.html` for each route (not `<page>/index.html`, which Netlify 301-redirects to a trailing slash). A new page must be added to `VALID_PATHS`, `PAGE_TITLES`, `PAGE_DESCRIPTIONS` and `public/sitemap.xml`.
- Business address in the JSON-LD (`index.html`) is ZIP-level only (78729, matching the Google Business profile). Never publish the street address — it is the owner's home.

## Content rules
- Only real material: no invented reviews, AI-generated "after" photos in the gallery, made-up neighborhoods, stats or certifications. Gallery photos must be the owner's own work.
- Reviews come from the Google Business profile (`GOOGLE_REVIEWS_URL` in `content.ts`); paste real ones into `REVIEWS` in `TestimonialsSection.tsx`.
- When changing default gallery/pricing/settings data, bump the version key in `AdminContext.tsx` so visitors' cached copies (localStorage) refresh.

## Workflow
Every push to `main` goes live on crystalrefinishing.com. Run `npm run build` before pushing, and only push after the owner approves the change.
