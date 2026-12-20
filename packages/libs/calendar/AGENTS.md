# AGENTS.md — @open-tear-off-calendar/calendar

Shared calendar domain library consumed by `packages/landing` (hero preview) and
`packages/apps/mobile/tauri` (the app). Ships TypeScript source directly —
consumers must list it in `transpilePackages`.

## Contents (`src/`)

- `calendar.ts` — lunar/date/weather/background/quote utilities (depends on
  `lunar-typescript`, `observances.ts`, `quotes.json`)
- `i18n.ts` — locale registry, detection and message catalogs
- `observances.ts` — religious/cultural observance tables
- `TearOffSheet.tsx` — the physical tear-off sheet component
- `use-is-client.ts` — hydration-safe client flag
- `quotes.json` — motivational quotes; refresh via
  `cd packages/data && uv run update.py`

## Commands

```bash
pnpm typecheck && pnpm lint && pnpm test
```

## Conventions

- No Next.js- or Tauri-specific imports — this package must stay consumable by
  any React/Next frontend.
- Keep exports through `src/index.ts`; consumers import the package name, not
  deep paths.
