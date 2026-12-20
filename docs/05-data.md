# 05 — Data

## Local browser data

The application stores small values in webview/browser storage. Key names are
prefixed to reduce collisions.

| Data                      | Storage characteristic                                   |
| ------------------------- | -------------------------------------------------------- |
| Events                    | Persistent `localStorage` array owned by the calendar UI |
| Language                  | Persisted locale under `open-tear-off-calendar:locale`   |
| Weather coordinates/cache | Persisted weather hook state/cache                       |
| Service-worker cache      | Cache Storage entries for shell/static/runtime resources |

Events are local to the device and browser/profile. They can be exported as an
ICS file and non-duplicate ICS events can be imported back into local storage;
there is no account sync.

## Quote dataset

`packages/data/quotes.json` is a static snapshot from the public motivational
quote API. It intentionally preserves the source response, including duplicate
quote texts, so the data update is reproducible and auditable.

Refresh it with:

```bash
cd packages/data
uv run update.py
```

The frontend imports the JSON as static application data. The quote index is
derived from a hash of the viewed local date, making the quote stable across
reloads while still varying by day.

## Built-in annual events

`packages/apps/mobile/tauri/src/data/events.ts` contains the annual event
dataset migrated from Omni. Entries are matched by Gregorian month/day every
year and include birthdays, holidays, celebrations, releases, milestones and
organisational founding dates. They are read-only application data, bundled
statically and therefore available offline. Personal events remain separate so
users can add/delete their own reminders without mutating the built-in dataset.

## Weather data

Open-Meteo responses are transient network data, including precipitation
probability, hourly temperature/probability arrays, UV index and air quality. A
recent snapshot may be cached for offline display, but it should not be treated
as authoritative after it becomes stale. Manual latitude/longitude values are
user data and remain on the device. Sunrise/sunset and moon illumination are not
network data: they are calculated locally from coordinates with `suncalc`;
`tz-lookup` supplies the coordinate's IANA timezone for display.

## Data invariants

- The application must render Gregorian/lunar dates with no network access.
- A malformed or unavailable quote must not break the sheet.
- Invalid weather coordinates should surface validation/error state rather than
  silently fetching a default location.
