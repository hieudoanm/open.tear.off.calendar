# 04 — Architecture

## Monorepo

```text
packages/landing/             Marketing site + PWA shell
packages/apps/mobile/tauri/  Calendar app (Next.js export) + Tauri v2 shell
packages/libs/calendar/      Shared calendar domain library
packages/data/                Quote refresh script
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

The landing site is served by GitHub Pages under `/open.tear.off.calendar/` and
applies that base path in production. The calendar app
(`packages/apps/mobile/tauri`) builds a plain static export with no base path —
the calendar is the root route `/` — which Tauri's `frontendDist` serves
directly. Both apps consume shared calendar code from
`@open-tear-off-calendar/calendar` (`packages/libs/calendar`).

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
