# 01 — Requirements

## Functional requirements

| Area           | Requirement                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------- |
| Landing        | `/` explains the product and links to the calendar.                                                                 |
| Calendar route | `/calendar/` fits one viewport without page scrolling.                                                              |
| Layout         | Calendar surface fills the viewport; primary content is constrained to a vertical 9:16 measure.                     |
| Date display   | Show Gregorian day, weekday, month/year, lunar date, zodiac/Gan-Zhi and quote.                                      |
| Navigation     | Previous/next day buttons plus a centered Today button hidden while viewing today.                                  |
| Midnight       | At exact local midnight, animate the outgoing sheet away and show the new date.                                     |
| Events         | Create, list and delete local events; show a useful empty state.                                                    |
| Weather        | Fetch Open-Meteo weather by latitude/longitude; permit manual coordinates and browser geolocation.                  |
| Offline        | App shell and static assets are service-worker cached; weather uses a cache or explicit internet-required state.    |
| Modal          | Details are grouped in Calendar, Events and Weather tabs.                                                           |
| i18n           | Support English, Vietnamese, German, French, Italian, Korean, Japanese, Simplified Chinese and Traditional Chinese. |
| Mobile         | Tauri wraps the static calendar and CI produces Android/iOS build artifacts.                                        |

## Non-functional requirements

- Static export only for the web application; no server-side rendering runtime.
- Dependencies pinned; no floating package versions.
- Flat monochrome design with colour reserved for semantic states.
- No CSS gradients.
- No telemetry, analytics or user accounts.
- Core calendar calculations must be deterministic and testable.
- The calendar should remain readable on low-resolution older devices.

## Acceptance checks

- `scrollHeight === innerHeight` on the calendar route for normal phone/tablet
  viewports.
- Reloading the production build offline still renders the calendar shell.
- The selected quote is stable for a given date.
- Toggling language persists across reloads.
- Weather failure never prevents date, lunar or event rendering.
