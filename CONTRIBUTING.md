# Contributing

Thanks for helping improve Open Tear-Off Calendar.

## Development setup

```bash
git clone https://github.com/hieudoanm/open.tear.off.calendar.git
cd open.tear.off.calendar
pnpm install
pnpm dev
```

Use Node.js `>=26.15.0`. Mobile work additionally requires the Rust, Android
and/or Xcode toolchains described in `docs/08-mobile.md`.

## Before opening a pull request

Run:

```bash
make verify
```

At minimum, changes to the web application should pass `pnpm lint`,
`pnpm typecheck`, `pnpm test` and `pnpm build`.

## Commit style

This repository uses conventional commits. Husky installs local hooks during
`pnpm install`:

- lint-staged formats staged files before commit
- commitlint validates the commit message

## Design and product constraints

- Keep `/calendar/` to one viewport with no page scrolling.
- Preserve offline-first behavior.
- Keep the monochrome flat visual system; no gradients.
- Use colour only for semantic states.
- Do not add accounts, analytics, telemetry or a required backend.
- Keep the Tauri shell thin; application logic belongs in shared frontend code.

## Documentation

Update `docs/` when changing behavior, architecture, mobile packaging or
operations. Update `AGENTS.md` when commands or repository conventions change.
