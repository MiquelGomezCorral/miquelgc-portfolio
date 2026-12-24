# Portfolio

Personal portfolio, live at [miquelgc.net](https://miquelgc.net). Built with Next.js 15 (App Router), React 19 and Tailwind, in English and Spanish.

## Run

```bash
bun install
bun dev          # http://localhost:3000
bun run build    # production build
bun run lint
```

`.env` values:

| Name | Used for |
|---|---|
| `GITHUB_TOKEN` | Reading the public repositories from GitHub |
| `CRON_SECRET` | Password of `/api/revalidate` (see below) |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`, `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` | Sending the contact form |
| `YOUTUBE_API_KEY` | Optional: channel numbers on the YouTube contact card |

## Structure

```
app/[locale]/           pages, prebuilt once per language
  (sections)/           sections of the home page (Experience, Studies, ...)
  (utils)/              shared components, constants and functions
  (global_state)/       Zustand store
  projects/             projects list, one page per project, interactive pages
app/api/revalidate/     refreshes the GitHub data
locales/{en,es}/        texts
public/, styles/        assets and global CSS
setup/merge.sh          ships develop to main
```

More detail lives in `AGENTS.md` and `.agents/`.

## Projects come from GitHub

- A repository shows up as a project when it has a `.portfolio.yaml` at its root (title, description, tags, `logo`, `gif`, `youtube`).
- The app keeps what GitHub answered in `.next/cache/fetch-cache/` for up to a year, so pages do not ask GitHub on every visit.
- **Live:** a Vercel job calls `/api/revalidate` every day at 00:00 UTC and fetches again only the repositories that changed.
- **Local:** nothing refreshes that copy, so it gets old. With `bun dev` running:

  ```bash
  curl -H "Authorization: Bearer <CRON_SECRET from .env>" http://localhost:3000/api/revalidate
  ```

  Then open `/projects` once. The answer lists the repositories that changed; a second call with an empty list means the copy is up to date.
- Images load from GitHub by their address and videos are YouTube embeds, so neither is part of that copy.

## Ship

- Work on `develop`; `main` is production. A push to `main` deploys on Vercel, a push to `develop` makes a preview.
- Raise `version` in `app/[locale]/(utils)/(constants)/configuration.tsx` (shown in the header's info box) with every ship, in its own commit: `release: version X.Y.Z`.
- `setup/merge.sh` merges `develop` into `main`, pushes and comes back to `develop`.

## Good to know

- `.next` sometimes breaks after a restart. Stop the server and run `rm -rf .next && bun dev` (Windows: `Remove-Item -Recurse -Force .next`). This also throws away the GitHub copy.
- Do not hit the live site with scripts in a loop: Vercel answers 403 "Security Checkpoint" for a while. To know when a deploy is done, look at the commit's Vercel status on GitHub.

---

<!-- portfolio-gallery:start -->
## Gallery

<p align="center">
  <img src="readme_images/Portfolio%20(1)_169.webp" alt="Portfolio (1)" width="48%" />
  <img src="readme_images/Portfolio%20(2)_169.webp" alt="Portfolio (2)" width="48%" />
  <img src="readme_images/Portfolio%20(3)_169.webp" alt="Portfolio (3)" width="48%" />
  <img src="readme_images/Portfolio%20(4)_169.webp" alt="Portfolio (4)" width="48%" />
  <img src="readme_images/Portfolio%20(5)_169.webp" alt="Portfolio (5)" width="48%" />
  <img src="readme_images/Portfolio%20(6)_169.webp" alt="Portfolio (6)" width="48%" />
</p>
<!-- portfolio-gallery:end -->
