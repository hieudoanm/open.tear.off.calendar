# Open Tear-Off Calendar

[![CI](https://github.com/hieudoanm/open.tear.off.calendar/actions/workflows/ci.yaml/badge.svg?branch=master)](https://github.com/hieudoanm/open.tear.off.calendar/actions/workflows/ci.yaml?branch=master)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Topics: `nextjs`, `tauri`, `pwa`, `offline-first`, `lunar-calendar`, `android`,
`ios`

Turn an old phone or tablet into an always-on vertical tear-off calendar. The
application presents one compact sheet per day, tears it away at local midnight,
and keeps working offline after the first online visit.

![Tear-off Calendar midnight tear-off animation](assets/demo/tear-off.gif)

**Web app:** the calendar is a PWA inside `packages/apps/mobile/tauri` — build
it from source (see
[Downloads](https://hieudoanm.github.io/open.tear.off.calendar/downloads/)).

## Features

- **One-screen calendar** — `/calendar/` fills the viewport without scrolling;
  the primary content is capped at a readable narrow measure.
- **Midnight tear animation** — a timer targets exact local midnight and tears
  the outgoing sheet away as the new day appears.
- **Offline-first** — service-worker caching, local events, local lunar/date
  calculation and bundled quotes; weather degrades to cache or a clear network
  state.
- **Lunar calendar context** — lunar date, zodiac, year/month/day Gan-Zhi, day
  officer (值神), daily suitable/avoid activities (宜忌), lunar festivals,
  religious observances, auspicious hours and exact solar-term times calculated
  on device.
- **Daily context** — sunrise/sunset, solar noon, golden hour, moon phase and
  moonrise/moonset, live sun-position compass, ISO week, day-of-year, year
  progress, mini month navigation, selectable featured countdowns, next
  solar-term countdown and zodiac-year countdown.
- **Almanac content** — 260+ "on this day" historical events, a daily word or
  idiom (Vietnamese tục ngữ included), seasonal produce by month and bundled
  daily quotes extendable with custom entries.
- **Events** — built-in annual birthdays/holidays with age and anniversary
  calculations, local add/delete events with multi-day spans and "day X of Y"
  tracking, tomorrow preview, multiple pinned countdowns, ICS import/export with
  recurring-event (RRULE) expansion and optional browser event notifications.
- **Regional public holidays** — legal holidays for Vietnam, the United States,
  Germany, France, Italy, Japan and Korea, including Easter-dependent,
  floating-weekday and Happy Monday calculations.
- **Tasks** — a built-in to-do list with optional due dates, overdue
  highlighting, completion tracking and due tasks surfaced on the sheet itself.
- **Backup and restore** — full settings, events, tasks, location and accent
  export as a single JSON file with one-click re-import.
- **Coordinate weather** — Open-Meteo by manual latitude/longitude or optional
  browser geolocation, including precipitation probability, hourly sparkline, UV
  index and air quality.
- **Multilingual** — English, Vietnamese, German, French, Italian, Korean,
  Japanese, Simplified Chinese and Traditional Chinese.
- **Accent schemes** — monochrome by default, with optional red, blue or green
  accents configured alongside language in the Settings tab.
- **Device state** — battery level/charging state, configurable night dimming on
  a fixed schedule or following local sunrise/sunset, optional one-pixel burn-in
  protection and keep-screen-on wake lock for long-running displays.
- **Sound** — paper-tear sound at the midnight tear and an optional hourly
  chime, both off by default and using WebAudio after first interaction.
- **Landscape layout** — side-by-side composition when the viewport is wider
  than tall, for wall-mounted tablets.
- **Display modes** — tear-off sheet, big-clock face with countdown line or a
  seven-day week strip, adjustable text size for distance viewing, local
  photo-slideshow backdrop and a print stylesheet for the daily sheet.
- **Sheet personality** — classic tear, gentle fade or slide-away midnight
  animations (or randomized), serif/sans/handwriting sheet typography, curated
  quote categories, an optional secondary-language date line and swipe
  navigation on touch devices.
- **URL configuration** — `?lat=…&lng=…&locale=…&accent=…&region=…&mode=…`
  configures a device on first visit, ideal for wall-mounted panels set up by
  bookmark.
- **Forgiving events** — deleting an event shows an undo toast for six seconds
  before it is committed.
- **Mobile shell** — Tauri Android/iOS artifacts built in CI, using native
  notifications for event reminders when running inside the shell.

## Repository layout

| Path                          | Component                                              | Stack                                         |
| ----------------------------- | ------------------------------------------------------ | --------------------------------------------- |
| `packages/landing/`           | Marketing site + PWA shell                             | Next.js 16, React, Tailwind CSS v4, DaisyUI 5 |
| `packages/apps/mobile/tauri/` | Calendar app — Next.js export + Tauri v2 mobile shell  | Next.js 16, React, Tauri v2, Rust             |
| `packages/libs/calendar/`     | Shared calendar domain library (lunar, i18n, sheet UI) | TypeScript, React                             |
| `packages/data/`              | Quote refresh script                                   | Python/uv                                     |
| `assets/`                     | Branding masters and generated rasters                 | SVG/PNG                                       |
| `docs/`                       | Product and engineering documentation                  | Markdown                                      |
| `.github/`                    | CI, release automation and community templates         | GitHub Actions                                |

Detailed documentation starts at [`docs/README.md`](docs/README.md).

## Quick start

```bash
pnpm install
pnpm dev
```

Open:

- Landing page: <http://localhost:3000/>
- Calendar app: <http://localhost:3100/>
  (`pnpm --filter @open-tear-off-calendar/mobile dev`)

The landing production build is a static export in `packages/landing/out/`
configured for GitHub Pages under `/open.tear.off.calendar/`; the calendar app
exports to `packages/apps/mobile/tauri/out/` with no base path.

Open the calendar once while online before using a device offline. This lets the
service worker cache the application shell and lets weather store a recent
snapshot for the selected coordinates.

## Development

```bash
pnpm build       # static production build
pnpm lint        # ESLint through Turborepo
pnpm typecheck   # TypeScript checks
pnpm test        # Vitest tests
pnpm format      # Prettier write
make verify      # main local verification gate
```

Git hooks are installed by `pnpm install` through Husky. `pre-commit` runs
lint-staged and `commit-msg` validates conventional commits.

## Mobile shell

`packages/apps/mobile/tauri/src-tauri/` wraps the statically exported calendar
with Tauri v2. The app builds a plain static export (calendar at `/`, no base
path) into `out/`, which `frontendDist` serves directly; generated Android and
iOS projects are locked to portrait orientation.

```bash
cd packages/apps/mobile/tauri
pnpm tauri:dev             # local Tauri shell
pnpm tauri:android:init    # requires Android SDK + NDK
pnpm tauri:android:dev
pnpm tauri:ios:init        # requires Xcode tooling
pnpm tauri:ios:dev
```

CI publishes rolling mobile artifacts in the `latest` release:

- `open-tear-off-calendar-android.apk` — Android debug/test build
- `open-tear-off-calendar-ios.xcarchive.zip` — unsigned iOS archive

The iOS archive is not an installable `.ipa`; exporting one requires Apple
signing credentials and provisioning. See
[`docs/08-mobile.md`](docs/08-mobile.md).

## Contributing

Please read [`CONTRIBUTING.md`](CONTRIBUTING.md). Keep the product local-first:
no accounts, analytics, telemetry or required backend.

## License

[MIT](LICENSE)
