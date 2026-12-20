# 06 — Frontend

## Stack

- Next.js 16 App Router
- React 19
- Tailwind CSS v4
- DaisyUI 5
- TypeScript
- Vitest for focused deterministic tests

## Important modules

| Path                                                                         | Responsibility                                           |
| ---------------------------------------------------------------------------- | -------------------------------------------------------- |
| `packages/apps/mobile/tauri/src/app/page.tsx`                                | Calendar route entry (root `/`)                          |
| `packages/apps/mobile/tauri/src/components/molecules/CalendarExperience.tsx` | Live state, modal, navigation and midnight orchestration |
| `packages/libs/calendar/src/TearOffSheet.tsx`                                | Sheet face and tear animation presentation               |
| `packages/libs/calendar/src/calendar.ts`                                     | Date/lunar/quote/background utilities                    |
| `packages/libs/calendar/src/i18n.ts`                                         | Locale registry, detection and messages                  |
| `packages/apps/mobile/tauri/src/lib/use-weather.ts`                          | Open-Meteo fetch/cache state                             |
| `packages/apps/mobile/tauri/public/sw.js`                                    | Service-worker cache implementation                      |

## State ownership

`CalendarExperience` is the integration boundary. Presentational panels receive
messages/data as props and should avoid owning global storage. Date navigation
uses a view override so “today” remains anchored to real time rather than being
copied indefinitely.

## Client rendering

The calendar is inherently time- and locale-dependent. Client-only guards avoid
hydration mismatches. `useIsClient` uses `useSyncExternalStore`; do not replace
it with effect-only state that causes a one-frame blank/hydration mismatch.

## Testing

Tests should focus on deterministic utilities: lunar calculations, quote index
stability, formatting and edge cases. Browser verification remains important for
viewport, modal and service-worker behaviour.

## Styling conventions

Use existing utility patterns before introducing new component abstractions.
Keep buttons rounded, avoid gradients and preserve tabular numerals.
