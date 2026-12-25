# packages/apps/mobile — OpenTearOffCalendar mobile app

The tear-off calendar application: a Next.js 16 static export (single route `/`,
no base path) wrapped by a Tauri v2 shell for Android/iOS/desktop. Calendar
domain code (lunar/date utilities, i18n, `TearOffSheet`, `useIsClient`) lives in
the shared `packages/libs/calendar` package
(`@open-tear-off-calendar/calendar`), consumed via `transpilePackages`. See
`tauri/AGENTS.md` for details.

## Layout

- `tauri/` (`@open-tear-off-calendar/mobile`) — the app:
  - `src/app/` — single route `/` rendering `CalendarExperience`
  - `src/components/molecules/` — calendar UI (experience, panels, sheet chrome)
  - `src/lib/`, `src/data/` — app-only state: weather, tasks, events dataset,
    preferences, notifications, sounds
  - `src-tauri/` — Tauri v2 host (`OpenTearOffCalendar`,
    `io.github.hieudoanm.opentearoffcalendar`); `gen/` ignored
  - `public/` — PWA assets (manifest, sw.js, icons)
  - `scripts/tauri-mobile-orient.mjs` — post-init portrait patch for generated
    Android/iOS projects

## Commands

Run inside `tauri/`:

```bash
pnpm dev                  # Next dev on :3100 (matches tauri devUrl)
pnpm build                # static export -> out/
pnpm tauri:dev            # Tauri shell against the dev server
pnpm tauri:android:{init,dev,build}   # requires Android SDK + NDK
pnpm tauri:ios:{init,dev,build}       # requires Xcode tooling
pnpm lint && pnpm typecheck && pnpm test
```

## Conventions

- The calendar fills one viewport edge-to-edge; no page scrolling — secondary
  controls live in the modal.
- Keep the export base-path-free; Tauri `frontendDist` is `../out`.
- Offline-first: weather degrades to cache, lunar/events are local.
- Do not commit generated `src-tauri/gen/` files or signing secrets; iOS CI
  produces an unsigned xcarchive.
