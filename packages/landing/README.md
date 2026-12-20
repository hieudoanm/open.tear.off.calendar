# Landing site

Next.js 16 App Router static export + Tailwind CSS v4 + DaisyUI 5. Marketing
site (`/`, `/downloads`) deployed to GitHub Pages under
`/open.tear.off.calendar/`, plus the installable PWA shell.

The calendar application itself lives in `packages/apps/mobile/tauri`
(`@open-tear-off-calendar/mobile`); shared calendar domain code (lunar dates,
i18n, `TearOffSheet`) lives in `packages/libs/calendar`
(`@open-tear-off-calendar/calendar`).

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

- `src/app/(site)/` — landing page and downloads page
- `src/components/molecules/` — marketing components plus
  `LandingCalendarPreview` (renders the shared `TearOffSheet`)
- `public/` — PWA/service-worker assets, icons, crawler metadata and manifest

## Conventions

- Keep `output: 'export'`; production must remain static files in `out/`.
- Production builds use `/open.tear.off.calendar` as the base path.
- Preserve offline-first behavior and test service-worker changes against a
  production build, not only the dev server.
