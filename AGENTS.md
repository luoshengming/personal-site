# AGENTS.md

This repository is luoshengming's personal website and a long-term project for collaborating with AI and keeping up with the latest frontend technologies. Read this file before changing code.

## Tech stack

- Next.js 16 (App Router, React Compiler, Turbopack)
- React 19 + TypeScript (strict mode)
- Tailwind CSS 4 (through `@tailwindcss/turbopack`, without `tailwind.config`)
- shadcn/ui 4 (`base-nova` style, based on Base UI; component source lives in `src/components/ui`)
- Motion for React (`motion/react`) for animations
- next-themes for dark and light modes
- Geist fonts (the `geist` npm package and local font files; no Google Fonts access during builds)
- Biome for formatting and lint
- Vitest 5 + Testing Library for unit tests; Playwright for E2E smoke tests
- pnpm 12 as the package manager

Dependency policy: keep all dependencies on their latest npm releases (currently including TypeScript 7). `minimumReleaseAge: 0` in `pnpm-workspace.yaml` is intentional so new releases can be adopted immediately; do not revert it without authorization. After upgrading dependencies, run `pnpm lint`, `pnpm test`, `pnpm typecheck`, and `pnpm build`.

## Common commands

```bash
pnpm dev         # Local development
pnpm build       # Static export to out/
pnpm test        # Vitest unit tests
pnpm test:e2e    # Playwright smoke tests
pnpm typecheck   # tsc --noEmit
pnpm lint        # biome check
pnpm format      # biome format --write
```

If no usable pnpm is available locally, use `npx --yes pnpm@12.26.0 <command>`. Node 25 and later no longer ship Corepack; do not recommend `corepack pnpm`.

Run at least `pnpm test`, `pnpm typecheck`, and `pnpm build` before committing.

## Architectural constraints (important)

- This project uses `output: "export"`, produces only static files, and deploys to GitHub Pages.
- **Never** use API Routes, Server Actions, middleware, ISR, request-time rendering, or any server-runtime capability.
- Every page must be fully prerendered at build time; dynamic routes require `generateStaticParams`.
- `next/image` has `unoptimized: true`; do not depend on an image optimization service.
- Static asset URLs under `public/` do not automatically receive `basePath`; prepend `process.env.NEXT_PUBLIC_BASE_PATH` when referencing them (wrap this in a helper when useful).
- Preview deployment is at `https://luoshengming.github.io/personal-site/`; CI injects `NEXT_PUBLIC_BASE_PATH` through `actions/configure-pages`. It becomes empty after switching to the production domain, with no code change required.
- `public/CNAME` is fixed to `luoshengming.com` to bind the production domain; do not change or delete it casually.

## Code organization

- `src/config/site.ts`: all site copy, navigation, projects, and about content. Prefer changing content here.
- `src/app/`: routes, layouts, metadata, static icons, robots, and sitemap.
- `src/components/sections/`: homepage sections.
- `src/components/ui/`: shadcn components; add them as needed with `pnpm dlx shadcn@latest add <component>`.
- `src/components/`: site-level components (header, footer, theme toggle, scroll-reveal animations, etc.).
- `src/lib/utils.ts`: exports `cn` (from the `cn` package).

## Design conventions

- Dark-first, with a fully functional light mode; use shadcn CSS variables and the brand variables in `src/app/globals.css` (`--brand`, `--gradient-*`, `--aurora-*`).
- Fonts: `--font-sans` for body text (Geist with Chinese system-font fallbacks), `--font-mono` for code.
- Keep animations restrained, use the `Reveal` component or Motion, and always respect `prefers-reduced-motion`.
- Preserve the `base-nova` style when adding shadcn components; do not mix in Radix-based variants.

## Commits and deployment

- Use Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`).
- Pushing to `main` automatically triggers GitHub Actions to build and deploy to GitHub Pages.
- The repository is public; never commit secrets, `.env`, local paths, or private project data.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
