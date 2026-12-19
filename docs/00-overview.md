# 00 — Overview

Open Tear-Off Calendar turns a retired phone or tablet into a small always-on
wall/desk calendar. It imitates a paper tear-off calendar: the current sheet
shows the date prominently, secondary details stay available in a modal, and the
sheet is torn away exactly at local midnight.

## Product vision

The product should feel calmer and more physical than a general-purpose calendar
application. It is designed for a dedicated screen that can remain plugged in
and open in fullscreen, kiosk or home-screen mode.

## Goals

- Present the current day in a vertical, high-contrast 9:16 composition.
- Work offline after the first successful online visit.
- Calculate lunar calendar information locally without a calendar API.
- Show local events without requiring an account or backend.
- Use coordinates for weather rather than precise continuous location tracking.
- Support multiple languages and writing systems.
- Package the same static web application as Android and iOS shells.

## Non-goals

- Account synchronisation across devices.
- A backend-hosted event database.
- Push notifications or background wake alarms.
- Pixel-perfect reproduction of any one regional printed calendar.
- Continuous geolocation tracking.

## Primary users

- Makers reusing an old phone or tablet as a household calendar.
- Users who want lunar dates and festivals alongside the Gregorian date.
- Users in multilingual households who need CJK and Latin script support.

## Terminology

- **Sheet** — the visible tear-off calendar face.
- **Details modal** — tabbed interface for Calendar, Events and Weather.
- **Viewed date** — date currently displayed; it may differ from today while
  navigating backward/forward.
- **Tear moment** — local midnight, when the outgoing date animates away.
