# AGENTS.md — miquelgc-portfolio

## Quick start

```bash
bun install       # Bun is the package manager (bun.lock)
bun dev           # → http://localhost:3000
bun run build     # production build
bun run lint      # ESLint (next/core-web-vitals)
```

Also `bun run start` to serve production build.

**No tests, no CI, no pre-commit hooks** in this repo.

## React 19 gotcha: `useRef<T>()` requires an initial value

In React 19, `useRef<Worker>()` (no argument) is a type error. Use `useRef<Worker>(null!)` for mutable refs assigned later (e.g. in `useEffect`).

## Known quirk: corrupted `.next`

`.next` cache sometimes corrupts after restart, causing build failures.

```bash
rm -rf .next && bun dev   # full wipe + restart (Linux)
```

## Architecture

- **Next.js 15 App Router** with `[locale]` dynamic segment for i18n.
- **English (`en`)** is default locale — URLs omit `/en/` prefix (`prefixDefault: false`). Spanish (`es`) uses `/es/` prefix.
- **Locales** in `locales/{en,es}/*.json` as i18next namespace JSON files.
- **Route groups**: `(utils)` for shared components/constants/functions, `(global_state)` for Zustand store, `(sections)` for page section components.
- **Projects page**: `app/[locale]/projects/page.tsx` lists projects; `[slug]/page.tsx` renders individual project pages; several named subdirs (`string_art/`, `boids_simulator/`, etc.) have their own `page.tsx` entries as interactive canvases/visualizations.
- **Path alias** `@/*` → project root (tsconfig.json).
- **Every page under `[locale]` is prebuilt** per language (`generateStaticParams` in `app/[locale]/layout.tsx`); GitHub data refreshes through the cache tags dropped by `app/api/revalidate/route.ts`. Avoid `cookies()`, `headers()` or `searchParams` in these pages: they turn the page back into a per-visit render.
- **Contact card numbers** (GitHub profile, YouTube channel) use the cache tag `social-profiles`: each authorised `/api/revalidate` call drops it, and the next page opened refreshes them. They need `YOUTUBE_API_KEY` in `.env`; without it the YouTube card shows text only. After adding the key, restart the server and call `/api/revalidate` (or rebuild); on Vercel, redeploy.
- **Pathname in markup**: a prebuilt English page is rendered as `/en/...` while the browser shows no prefix. When what a component renders depends on the pathname, use `useBrowserPathname` (`(utils)/(functions)/useBrowserPathname.ts`), not `usePathname`.

### Key files

| File | Role |
|---|---|
| `middleware.js` | i18n routing via `next-i18n-router` |
| `i18nConfig.js` | locale list + default |
| `app/i18n.js` | i18next init helper (server-side) |
| `next.config.ts` | image remotePatterns (raw.githubusercontent.com) |
| `app/[locale]/(utils)/TranslationsProvider.js` | client-side provider wrapper |
| `app/[locale]/(global_state)/state.tsx` | Zustand store for page-stack navigation |
| `app/[locale]/(utils)/(constants)/configuration.tsx` | Global config (version, art params, search scoring) |
| `app/[locale]/(utils)/(constants)/nameSpaces.d.tsx` | i18n namespace arrays |

## UI stack

- **Tailwind CSS 3** with custom `oklch()` color tokens (`miquel-background`, `miquel-black-*`, `miquel-white-*`, `miquel-blue-*`, `miquel-purple-*`, `miquel-green-*`, `miquel-amber-*`).
- **styled-components** v5 also used — components may mix Tailwind + styled-components.
- Custom CSS in `styles/globals.css`: `.miquel-opacity`, `.miquel-transition`, `.bg-miquel-gradient`, loader animations (`.loader-blob`, `.loader-circle`), `.animate-float`.
- **Framer Motion** for animations, **canvas-confetti** for confetti, **EmailJS** for contact form.
- **Toast notifications** via `useToastStore` (Zustand) — use `useToastStore.getState().addToast(msg, 'success'|'error'|'info')`. `<ToastContainer />` mounted in root layout.
- **Icons** are `.svg` files in the icon set, `public/assets/icons/{white,color,tech-white,country}/`, drawn with the `Icon` component (`app/[locale]/(utils)/(components)/Icons.tsx`: `src` is the file name, `type` the folder). No `<svg>` markup or path strings in components. New icons are Phosphor Icons or simple edits of them.

## Git workflow

- `main` = production, `develop` = active development.
- Merge: `develop` → `main` → push → switch back to `develop`.
- `setup/merge.sh` automates this (local use only, no CI).
- Every ship raises `version` in `configuration.tsx` in its own commit, `release: version X.Y.Z`; fixes only is a patch step.
- A push to `main` is the deploy. Wait for it on the commit's Vercel status on GitHub, then fetch the live page once; polling the site gets a 403 "Security Checkpoint" from Vercel.

## Local GitHub data

The dev server keeps GitHub answers in `.next/cache/fetch-cache/` for a year and nothing refreshes them locally. To refresh, with `bun dev` running, call `GET http://localhost:3000/api/revalidate` with `Authorization: Bearer <CRON_SECRET from .env>`, then open `/projects` once. Never print the secret.

## Search data (SEO and AI assistants)

What search engines and AI assistants read about the site. None of it shows on the pages, so
it goes stale without anyone noticing: update it when the owner's profile changes.

| What changed | Where to update |
|---|---|
| Name | `FullName` in `constants.text.d.tsx`; `PROFILE.alternateName` in `seo.ts`; the `seo.home_*` and `seo.projects_description` texts in both locales; `public/llms.txt` |
| Role or job title | `PROFILE.jobTitle` in `app/[locale]/(utils)/(functions)/seo.ts`; `seo.home_title` and `seo.home_description` in `locales/{en,es}/general.json`; `public/llms.txt` |
| New skills or focus | `PROFILE.knowsAbout` in `seo.ts`; `seo.home_description` and `seo.projects_description` in both locales; `public/llms.txt` |
| Company | `PROFILE.worksFor` in `seo.ts` |
| Degree or university | `PROFILE.alumniOf` in `seo.ts` |
| Portrait | `portraitSrc` in `configuration.tsx` (the page and the search data both read it); it must be a committed file under `public/` |
| City | `PROFILE.address` in `seo.ts`; the two `seo.home_description` texts; `public/llms.txt` |
| GitHub or LinkedIn link | `GithubLink`, `LinkedinLink` in `constants.text.d.tsx`; `public/llms.txt` |
| Projects list title | `seo.projects_title` in `locales/{en,es}/general.json` |
| Domain | `siteUrl` in `configuration.tsx`; the links in `public/llms.txt` |
| New page | export `generateMetadata` that returns `pageMetadata({...})`; add its path to `app/sitemap.ts` |

A new GitHub project needs nothing: it gets its own title, and joins the sitemap at the next deploy at the latest.

Rules:

- A page returns the whole `pageMetadata` object. Next replaces, not merges, `openGraph` and
  `alternates` between layout and page.
- Location in search data is "Valencia"; never write "Almenara" there.
- `/banking/*` is `noindex` and is named in no sitemap, `robots.txt`, `llms.txt` or link. Do not
  add a `Disallow` for it: that would advertise the path and hide the `noindex`.
- Visible page text is the owner's. Do not edit it for SEO.
- No `dynamicParams` export: a parent's `false` stops newly added GitHub projects from opening.

Check after a change: `bun run build && bun run start`, then read `/` and `/es` (title,
description, the `application/ld+json` block), `/robots.txt`, `/sitemap.xml` and `/llms.txt`.
On live, after the deploy: `npx lighthouse https://miquelgc.net --only-categories=seo` and
`npx is-agentic miquelgc.net` (its report refreshes only when older than 6 hours).

## Adding a new locale string

1. Add the key to the relevant namespace JSONs in both `locales/en/` and `locales/es/`.
2. If the namespace is new, add it to the arrays in `nameSpaces.d.tsx`.
3. Components use `useTranslation(namespace)` from `react-i18next` client-side, or `t` from `initTranslations()` server-side.

**Note:** `locales/{en,es}/languages.json` exists but is NOT listed in `nameSpaces.d.tsx` — it's an orphaned namespace file. Do not add keys to it; remove it or register it if needed.
