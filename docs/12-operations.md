# 12 — Operations

## Setup

```bash
pnpm install
```

Node.js `>=26.15.0` and pnpm `12.30.1` are expected. Rust/Android/iOS toolchains
are only required for mobile builds.

## Daily commands

```bash
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm format
make verify
```

`make verify` runs the main local gate: formatting check, lint, typecheck,
tests, static build, Rust formatting check and Clippy.

## Git hooks

`pnpm install` runs `husky || true`. Hooks live in `.husky/`:

- `pre-commit` — lint-staged formatting
- `commit-msg` — conventional-commit validation

Commit subjects use conventional commits with a maximum header length of 100.

## CI

`.github/workflows/ci.yaml` covers JavaScript validation, GitHub Pages deploy,
Android artifact build, iOS archive build and the rolling `latest` release.
Mobile jobs run Tauri init in CI because `src-tauri/gen/` is not committed.

## Release

On `master`, mobile artifacts are collected into a rolling GitHub Release named
`latest` with `RELEASE.md` as its body. Android receives a debug/test APK. iOS
receives an unsigned xcarchive zip until signing credentials are intentionally
configured.

## Assets

```bash
make assets
```

This regenerates PNG brand assets and syncs browser/PWA icons, logos and social
images into `packages/apps/mobile/tauri/public`.

## Troubleshooting

- **Gray modal after hot reload** — usually stale dev/service-worker state; hard
  reload or restart the dev server.
- **Tauri icon is not RGBA** — regenerate/convert icons with an alpha channel.
- **iOS landscape returns after init** — rerun
  `scripts/tauri-mobile-orient.mjs`.
- **Android local build fails** — install both Android SDK and NDK; CI installs
  the required toolchain itself.
