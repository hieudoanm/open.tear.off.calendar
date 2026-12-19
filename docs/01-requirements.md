# 01 — Requirements

## Functional requirements

| Area           | Requirement                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------- |
| Landing        | `/` explains the product and links to the calendar.                                                                 |
| Calendar route | `/calendar/` fits one viewport without page scrolling.                                                              |
| Layout         | Calendar surface fills the viewport; primary content is constrained to a readable narrow measure.                   |
| Date display   | Show Gregorian day, weekday, month/year, lunar date, zodiac/Gan-Zhi, quote, ISO week and year progress.             |
| Navigation     | Previous/next day buttons plus a centered Today button hidden while viewing today.                                  |
| Midnight       | At exact local midnight, animate the outgoing sheet away and show the new date.                                     |
| Events         | Create, list, delete, import and export local events; show empty state, countdowns and optional notifications.      |
| Weather        | Fetch Open-Meteo weather by latitude/longitude, including precipitation, hourly data, UV index and air quality.     |
| Astronomy      | Calculate sunrise/sunset, solar noon, golden hour, moon phase/illumination and moonrise/moonset locally.            |
| Almanac        | Show lunar festivals, cultural/religious observances, auspicious hours and exact solar-term times.                  |
| Device         | Show battery state; provide night dimming, burn-in protection and browser event notifications where supported.      |
| Offline        | App shell and static assets are service-worker cached; weather uses a cache or explicit internet-required state.    |
| Modal          | Details are grouped in Calendar, Events, Weather and Settings tabs.                                                 |
| i18n           | Support English, Vietnamese, German, French, Italian, Korean, Japanese, Simplified Chinese and Traditional Chinese. |
| Mobile         | Tauri wraps the static calendar and CI produces Android/iOS build artifacts.                                        |

## Non-functional requirements

- Static export only for the web application; no server-side rendering runtime.
- Dependencies pinned; no floating package versions.
- Flat monochrome-first design with optional red, blue or green user accents.
- No CSS gradients.
- No telemetry, analytics or user accounts.
- Core calendar calculations must be deterministic and testable.
- The calendar should remain readable on low-resolution older devices.

## Acceptance checks

- `scrollHeight === innerHeight` on the calendar route for normal phone/tablet
  viewports.
- Reloading the production build offline still renders the calendar shell.
- The selected quote is stable for a given date.
- Toggling language or accent scheme persists across reloads.
- Weather failure never prevents date, lunar or event rendering.
