# 02 — User experience

## Routes

### `/`

A concise monochrome landing page. It explains why the application exists, shows
the actual interface direction and provides one obvious call to action to open
the calendar.

### Calendar app (`packages/apps/mobile/tauri`, route `/`)

The dedicated calendar surface. It fills the viewport edge-to-edge and avoids
page scrolling. The main sheet hierarchy is:

1. live time, weekday and Details button
2. large numeric Gregorian day
3. month/year and lunar summary
4. quote and compact festival/zodiac context
5. previous/Today/next navigation at the bottom

The content column is capped at a readable maximum width while the accent
header, surface and backdrop may span the full viewport.

## Details modal

The modal has four tabs:

- **Calendar** — zodiac icon, daily quote, mini month navigation and collapsible
  groups for date metrics, extended sun/moon data, selectable countdowns, lunar
  calendar, observances and solar-term/almanac details
- **Events** — built-in annual events, next-event countdown, ICS import/export,
  personal empty state, upcoming/today events, add/delete controls
- **Weather** — coordinates, geolocation, refresh, precipitation probability,
  hourly temperature/precipitation sparkline, UV index, air quality and daylight
- **Settings** — language, accent selection, featured countdown, almanac
  visibility, battery, night dimming, burn-in protection and notifications

The modal is intentionally compact because the device may be small. It uses a
single-column layout rather than a dashboard-like multi-pane arrangement.

## Date navigation

Previous and next move the viewed date one day at a time. The centered Today
button returns to the current date and is hidden when already viewing today.
Changing the viewed date changes date-derived quote/lunar information but does
not create a second independent calendar state.

## Offline states

- Offline before first successful load: the browser cannot load the app; this is
  outside service-worker control.
- Offline after first load: shell, calendar data, events and quote render.
- Weather without a cache: an explicit internet-required/error state appears.
- Weather with a cache: cached weather may be shown with stale-state context.

## Feedback and motion

Animation is purposeful: the midnight tear communicates date replacement, and
small interaction states communicate press/loading. Decorative animation is
avoided.
