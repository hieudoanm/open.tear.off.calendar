# AGENTS.md — @open.tear.off.calendar/tauri

The tear-off calendar application: a Next.js 16 static export (calendar at route
`/`, no base path) wrapped by a Tauri v2 shell for Android/iOS/desktop.

## Structure

- `src/app/` — single route `/` rendering `CalendarExperience`
- `src/components/molecules/` — calendar UI (experience, panels, sheet chrome)
- `src/lib/`, `src/data/` — app-only state: weather, tasks, events dataset,
  preferences, notifications, sounds
- `src-tauri/` — Tauri v2 host; `gen/` and `target/` are generated/ignored
- `scripts/tauri-mobile-orient.mjs` — post-init portrait patch for generated
  Android/iOS projects
- `public/` — PWA assets (manifest, sw.js, icons)

Shared calendar domain code (lunar/date utilities, i18n messages,
`TearOffSheet`, `useIsClient`) is **not** here — it lives in
`packages/libs/calendar` (`@open.tear.off.calendar/calendar`) and is consumed
via `transpilePackages`.

## Commands

```bash
pnpm dev                  # Next dev on :3100 (matches tauri devUrl)
pnpm build                # static export -> out/
pnpm tauri:dev            # Tauri shell against the dev server
pnpm tauri:android:{init,dev,build}   # requires Android SDK + NDK
pnpm tauri:ios:{init,dev,build}       # requires Xcode tooling
pnpm lint && pnpm typecheck && pnpm test
pnpm e2e:screenshots  # capture production screenshots into screenshots/ (run `pnpm build` first)
```

## Conventions

- The calendar fills one viewport edge-to-edge; no page scrolling — secondary
  controls live in the modal.
- Keep the export base-path-free; Tauri `frontendDist` is `../out`.
- Offline-first: weather degrades to cache, lunar/events are local.
- iOS CI produces an unsigned xcarchive; signing secrets are never committed.
