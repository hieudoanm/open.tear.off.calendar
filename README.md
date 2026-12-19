# Open Tear-Off Calendar

[![CI](https://github.com/hieudoanm/open.tear.off.calendar/actions/workflows/ci.yaml/badge.svg?branch=master)](https://github.com/hieudoanm/open.tear.off.calendar/actions/workflows/ci.yaml?branch=master)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Topics: `nextjs`, `tauri`, `pwa`, `offline-first`, `lunar-calendar`, `android`,
`ios`

Turn an old phone or tablet into an always-on vertical tear-off calendar. The
application presents one compact sheet per day, tears it away at local midnight,
and keeps working offline after the first online visit.

![Open Tear-Off Calendar](assets/branding/png/og.png)

**Web app:** <https://hieudoanm.github.io/open.tear.off.calendar/calendar/>

## Features

- **One-screen calendar** — `/calendar/` fills the viewport without scrolling;
  the primary content follows a vertical 9:16 measure.
- **Midnight tear animation** — a timer targets exact local midnight and tears
  the outgoing sheet away as the new day appears.
- **Offline-first** — service-worker caching, local events, local lunar/date
  calculation and bundled quotes; weather degrades to cache or a clear network
  state.
- **Lunar calendar context** — lunar date, zodiac, Gan-Zhi, festivals and solar
  terms calculated on device.
- **Events** — built-in annual birthdays/holidays plus local add/delete events
  with an empty state and no account or backend requirement.
- **Coordinate weather** — Open-Meteo by manual latitude/longitude or optional
  browser geolocation.
- **Multilingual** — English, Vietnamese, German, French, Italian, Korean,
  Japanese, Simplified Chinese and Traditional Chinese.
- **Mobile shell** — Tauri Android/iOS artifacts built in CI.

## Repository layout

| Path                          | Component                                               | Stack                                         |
| ----------------------------- | ------------------------------------------------------- | --------------------------------------------- |
| `packages/landing/`           | Landing page, calendar application, PWA and Tauri shell | Next.js 16, React, Tailwind CSS v4, DaisyUI 5 |
| `packages/data/`              | Static quote dataset and refresh script                 | JSON, Python/uv                               |
| `packages/landing/src-tauri/` | Thin mobile host around the static calendar             | Tauri v2, Rust                                |
| `assets/`                     | Branding masters and generated rasters                  | SVG/PNG                                       |
| `docs/`                       | Product and engineering documentation                   | Markdown                                      |
| `.github/`                    | CI, release automation and community templates          | GitHub Actions                                |

Detailed documentation starts at [`docs/README.md`](docs/README.md).

## Quick start

```bash
pnpm install
pnpm dev
```

Open:

- Landing page: <http://localhost:3000/>
- Calendar: <http://localhost:3000/calendar/>

The production build is a static export in `packages/landing/out/` configured
for GitHub Pages under `/open.tear.off.calendar/`.

Open the deployed calendar once while online before using a device offline. This
lets the service worker cache the application shell and lets weather store a
recent snapshot for the selected coordinates.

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

`packages/landing/src-tauri/` wraps the statically exported calendar with Tauri
v2. The mobile build disables the GitHub Pages base path, copies
`out/calendar/index.html` over `out/index.html`, and locks generated Android and
iOS projects to portrait orientation.

```bash
cd packages/landing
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
