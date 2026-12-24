# Decisions

**Purpose:** Record choices that are CLOSED. The agent must not reopen them.

**How to use this file:**
- Each entry is final. Do not propose alternatives unless explicitly asked.
- If a decision genuinely needs revisiting, surface it as a question — do not silently deviate.

## Format
Each decision: date, what was decided, what was rejected, why.

## Entries
### 2026-12-24 — Phone and iPad layout below 1024 px
- **Chosen:** Below 1024 px (phone, and iPad held upright) the site uses layouts made for a narrow screen; from 1024 px it stays as it was. One markup per section, rearranged with CSS breakpoints, never by reading the window width in JavaScript (pages are prebuilt). Hero: photo beside the name, C.V. button and four round icon buttons on one row. Technologies: one folding group per category. Projects filters: folded behind a "Filters" button that shows the active count; search and sort stay visible. Footer: stacked, contact links as one centred block. Section titles one or two Tailwind steps smaller; body text, logos, thumbnails and SVGs unchanged.
- **Chosen:** The project image strip keeps moving by itself and can be dragged with finger or mouse. Drag lives in `DragStrip.tsx`, a wrapper around the unchanged `Marquee.tsx`; every other moving strip is untouched.
- **Rejected:** Shrinking body text, logos or cards; a second set of components for phones; a large image viewer on tap; editing `Marquee.tsx`; choosing layouts in JavaScript by viewport.
- **Why:** The owner found the phone page "just a verticalization of the desktop version", asked for real rearrangements while keeping what reads well, and asked not to risk the shared moving strip.
- **Locked.** Do not edit `Marquee.tsx` for drag; do not change sizes from 1024 px up as a side effect of phone work; sizes are measured against the row, never `100vw`.

### 2026-12-23 — Contact link previews: one shared card, numbers refreshed nightly
- **Chosen:** The contact links (CV, email, LinkedIn, GitHub, YouTube) show a Base UI Preview Card shared by every link (`LinkPreview.tsx`), mounted once in the footer. GitHub and YouTube numbers and picture addresses are read when a page is built and cached under the `social-profiles` tag; the nightly `/api/revalidate` job drops the tag and the first page built afterwards reads them once. A service that cannot be read falls back to written text. Devices without hover get no card.
- **Rejected:** A hand-built card on a positioning library, one card per link, a fetch on each visit or on hover, timed revalidation, a picture of the CV PDF.
- **Why:** The owner asked for the reference site's component, one card that glides between links, real numbers that are preloaded, and at most one refresh a day through the existing cron.
- **Locked.** Pages under `[locale]` stay prebuilt; no read of GitHub or YouTube outside a page build; each link's click action, key action and place in the Tab order stay as they were. Keyboard focus on a link also shows the card and Escape closes it; the card adds no Tab stop of its own.

### 2026-06-20 — Technologies use category-based grouping, not star ratings
- **Chosen:** Tech categories: `languages`, `tools`, `data`, `ai`, `others`. Each technology belongs to one or more categories.
- **Rejected:** Per-tech star rating system, single-category assignment.
- **Why:** Multi-category enables cross-cutting grouping; `others` absorbs low-priority tech so they don't clutter main categories.
- **Locked.** Do not reinstate star ratings.

### 2026-06-20 — Only "languages" category gets color on tech icons
- **Chosen:** Color coding applied only to `languages` category (keyed by tech name). Other categories render in default/neutral.
- **Rejected:** Per-category colors, all categories colored.
- **Why:** User explicitly requested "Only those under Lenguajes de Programación get the color."
- **Locked.** Do not add colors to other tech categories without owner approval.

### 2026-06-19 — Toast notifications replace alert()
- **Chosen:** Zustand `useToastStore` with `ToastContainer` mounted in root layout. Call `useToastStore.getState().addToast(msg, 'success'|'error'|'info')`.
- **Rejected:** `alert()`, custom modal library, per-component toast state.
- **Why:** Centralized, accessible, non-blocking. User explicitly requested replacement of all `alert()` calls.
- **Locked.** Do not use `alert()` for user feedback.

### 2026-06-19 — Reuse existing Card/Carousel components with params
- **Chosen:** Pass boolean/string parameters to existing `Card` and `Carrousel` components for variant behavior (e.g., `descriptionStyle="below"`). Keep card data in `CardType` interface.
- **Rejected:** Creating separate card/carousel component variants per use case.
- **Why:** User explicitly stated "try not to change the cards or the carrousel code... make it compatible with current usage" and "try to use the same component, just add a parameter."
- **Locked.** Do not fork card/carousel for minor layout differences.

### 2026-06-19 — Card description bullet points use '-' prefix
- **Chosen:** Bullet points in card descriptions rendered from `\n- ` in locale strings. Card component splits on `\n` and renders `- ` lines as `<li>`.
- **Rejected:** HTML markup in locale JSON, separate bullet-list field on CardType.
- **Why:** Keeps locale data plain text, reuses existing card rendering logic.
- **Locked.**

### 2026-06-25 — Projects filtered: main list vs "others" carousel
- **Chosen:** `getGithubProjects` accepts a filter parameter (`"main"` / `"other"`). Main list shows non-other tagged projects. "Other" tagged projects appear in a separate carousel at page bottom.
- **Rejected:** Single unified list, separate API call for others.
- **Why:** Clean separation — main projects get focused display, low-priority projects get scrollable carousel.
- **Locked.**

### 2026-06-25 — Locale is passed explicitly, not inferred
- **Chosen:** All functions that need locale accept it as a parameter. `pick()` helper in `github-projects.ts` handles `I18nField` selection.
- **Rejected:** Inferring locale from `t.language`, `i18n.language`, or URL parsing inside data-fetch functions.
- **Why:** `t.language` unreliable in server context; explicit parameter is deterministic and testable.
- **Locked.**

### 2026-08-15 — Portfolio data and media use centralized SHA-based revalidation
- **Chosen:** Keep one daily Vercel cron. Cache the repository list and each repository's `.portfolio.yaml` independently with tags. The cron compares cached revisions with a live GitHub check and invalidates only repositories whose YAML or referenced media blob SHAs changed.
- **Chosen:** Version remote media URLs with the individual Git blob SHA. Normalize YAML media paths before looking them up. Keep image optimization enabled with a 31-day minimum cache TTL.
- **Rejected:** Per-repository GitHub workflows, a database or generated manifest, polling every request, and disabling image optimization globally.
- **Why:** The portfolio repositories should require no maintenance, unchanged projects should remain cached, and changed images should refresh without repeatedly transforming unchanged assets.
- **Operational constraint:** `GITHUB_TOKEN` is required in Vercel for the authenticated GitHub API limit. The cron revision check fails closed when GitHub tree responses are truncated or unavailable rather than silently missing media changes. Normal page rendering may fall back to the YAML SHA during a transient media-metadata failure so the portfolio remains available; the next successful cron check corrects the URL.
- **Failure handling:** Repository revision checks use `Promise.allSettled`. Successful repositories continue through comparison and revalidation; failed repositories are excluded and keep their existing cache. One summary failure email is sent through the existing EmailJS service using its REST API, without allowing email delivery failure to undo revalidation.
- **Deferred:** Healthchecks.io success/failure pings remain a separate follow-up and are not part of this code change.
- **Locked.**

### 2026-12-23 — Search-facing page data comes from one helper; banking pages stay unlisted
- **Chosen:** Page information for search engines and AI assistants is built by `pageMetadata` in `app/[locale]/(utils)/(functions)/seo.ts`; facts about the owner sit in its `PROFILE` constant (his name and profile links in `constants.text.d.tsx`), the domain in `CONFIG.siteUrl`, the wording in the `seo` keys of `locales/{en,es}/general.json` and in `public/llms.txt`. The "Search data" section of `AGENTS.md` lists every place. Every indexable page names itself as canonical with `en`, `es` and `x-default` alternates.
- **Chosen:** `/banking/*` is `noindex` and never appears in the sitemap, `robots.txt`, `llms.txt` or links.
- **Rejected:** A `Disallow` for `/banking` (it advertises the path and hides the `noindex`); `dynamicParams = false` to 404 bad locales (a parent's `false` stops new GitHub projects from opening; the layout calls `notFound()` instead); editing visible page text for SEO.
- **Why:** The owner writes the visible text by hand and wants search data changed without touching it; the banking pages belong to a private project that must be reachable by link but not findable.
- **Locked.**
