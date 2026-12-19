# Landing and calendar application

Next.js 16 App Router static export + Tailwind CSS v4 + DaisyUI 5. This package
contains both the marketing landing page (`/`) and the actual one-screen
calendar (`/calendar/`), plus the Tauri mobile shell.

## Commands

```bash
pnpm install
pnpm run dev
pnpm run build
pnpm run lint
pnpm run typecheck
pnpm run test
```

## Structure

- `src/app/(site)/page.tsx` — monochrome product landing page
- `src/app/calendar/page.tsx` — fixed-viewport tear-off calendar route
- `src/components/molecules/` — calendar experience, sheet, modal panels and
  shared landing components
- `src/lib/` — calendar calculations, annual-event matching, i18n, weather state
  and utilities
- `src/data/events.ts` — built-in annual events migrated from Omni
- `public/` — PWA/service-worker assets, icons, crawler metadata and manifests
- `src-tauri/` — Tauri v2 mobile shell; generated `gen/` output is ignored
- `scripts/` — mobile static-export preparation and orientation patching

## Conventions

- Keep `output: 'export'`; production must remain static files in `out/`.
- Production web builds use `/open.tear.off.calendar` as the base path; mobile
  builds set `TAURI_BUILD=1` and open the calendar directly.
- Keep `/calendar/` compact: one viewport, no page scrolling, details in the
  Calendar/Events/Weather modal tabs.
- Use the monochrome flat system. No gradients; colour only communicates state.
- Preserve offline-first behavior and test service-worker changes against a
  production build, not only the dev server.
- Do not commit Tauri signing credentials or generated mobile projects.

See the repository-level `README.md`, `AGENTS.md` and `docs/` for the complete
project contract.
