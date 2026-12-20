# AGENTS.md — open.tear.off.calendar

Next.js 16 + Tailwind CSS v4 + DaisyUI 5 static site.

## Structure

- `packages/landing/` — marketing site (`/`, `/downloads`) + installable PWA
  shell; consumes the shared calendar library for the hero preview
- `packages/apps/mobile/tauri/` — `@open-tear-off-calendar/mobile`, the calendar
  app itself: Next.js static export at `/` wrapped by a Tauri v2 shell
  (`src-tauri/`, generated `gen/` ignored) for Android/iOS/desktop
- `packages/libs/calendar/` — `@open-tear-off-calendar/calendar`, shared
  calendar domain code: lunar/date/weather/background utilities, i18n messages,
  observances, `TearOffSheet`, `useIsClient`, `quotes.json`
- `packages/apps/mobile/tauri/src/components/molecules/CalendarExperience.tsx` —
  live calendar, midnight tear scheduling, modal shell
- `packages/apps/mobile/tauri/src/lib/use-weather.ts` — Open-Meteo loading and
  cache behavior
- `packages/apps/mobile/tauri/src/data/events.ts` — migrated annual events
  dataset (birthdays, holidays and foundings) matched by Gregorian month/day
- `packages/apps/mobile/tauri/public/sw.js` — offline runtime cache
- `packages/apps/mobile/tauri/scripts/tauri-mobile-orient.mjs` — post-init
  portrait orientation patch for generated Android/iOS projects
- `packages/libs/calendar/src/quotes.json` — motivational quote dataset; refresh
  with `cd packages/data && uv run update.py`
- `assets/` — branding SVG masters and generated PNGs; run `make assets` after
  editing masters
- `docs/` — numbered product/engineering documentation; update it with behavior
  or architecture changes
- `.husky/` + root `lint-staged`/commitlint config — local formatting and
  conventional-commit hooks

## Commands

```bash
pnpm install
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm format
make verify
```

## Conventions

- Keep the calendar route compact: one viewport, no page scrolling; secondary
  controls belong in the modal.
- Follow the AI unslop rules: no filler badges, no decorative labels, icons from
  `react-icons/pi`, tabular numerals, obvious primary CTA, loading states and
  purposeful animation only.
- Use the monochrome-first landing system learned from `open.deck`: black/white
  surfaces, flat design, fully rounded buttons and optional user-selectable
  red/blue/green accents. Accent colour is interactive chrome, not a status
  signal.
- The calendar route fills the viewport edge-to-edge; `.calendar-content-size`
  is the centered content column capped at a readable `30rem` maximum width.
- Do not use CSS gradients. The dynamic backdrop uses monochrome flat generated
  SVG artwork plus a grayscale seeded image layer.
- Preserve offline-first behavior. Lunar dates and events are local; weather
  must degrade to cached data or a clear internet-required state.
- Dependencies are pinned. The production build must remain a static export.
- The calendar app builds a plain static export (no base path) at
  `packages/apps/mobile/tauri/out/`; Tauri's `frontendDist` points there. iOS CI
  produces an unsigned xcarchive because installable IPAs require Apple signing
  credentials.
- Commits use conventional-commit messages; `.husky/pre-commit` runs lint-staged
  and `.husky/commit-msg` runs commitlint.
- CI builds the web export, Android APK, unsigned iOS archive and rolling
  `latest` release. Do not commit generated `src-tauri/gen/` files or signing
  secrets.

## Validation

`make verify` is the full local gate. At minimum, `pnpm lint`, `pnpm typecheck`,
`pnpm test` and `pnpm build` should all pass; Rust changes also need cargo
fmt/clippy.
