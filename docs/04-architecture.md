# 04 — Architecture

## Monorepo

```text
packages/landing/   Next.js static application, PWA assets and Tauri shell
packages/data/      Quote dataset and refresh script
assets/             Branding masters and generated rasters
docs/               Product/engineering documentation
.github/            CI, templates and community metadata
```

pnpm and Turborepo orchestrate JavaScript tasks. The Rust Tauri shell is built
through the Tauri CLI/Cargo rather than Turborepo.

## Runtime architecture

The web application is a static Next.js export. There is no application server.
The browser runtime owns:

- date/time observation and midnight scheduling
- lunar calendar, festival, observance and almanac computation
- local sunrise/sunset and moon-phase computation
- event persistence in `localStorage`
- battery state when the webview exposes the Battery Status API
- local ICS import/export and browser Notification delivery
- night-dimming scheduling and burn-in-prevention offsets
- language detection/persistence
- weather fetching and cache fallback
- service-worker asset/runtime caching

## Static export and base path

GitHub Pages serves the repository under `/open.tear.off.calendar/`, so the
normal web build applies that base path. Mobile builds set `TAURI_BUILD=1`,
remove the base path and copy the generated calendar HTML to the Tauri entry
point so the shell opens the calendar directly.

## Offline flow

1. User opens the production calendar online.
2. The service worker caches the shell and static resources.
3. Later navigation can be served from cache.
4. Local data continues to work because it is computed or stored on device.
5. Weather uses cached data when available, otherwise a clear network state.

## Tauri mobile architecture

Tauri embeds the same static export in a native webview. Rust exists only as a
thin host shell; product logic remains in TypeScript to avoid platform-specific
divergence.
