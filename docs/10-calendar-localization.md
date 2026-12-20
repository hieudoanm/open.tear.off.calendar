# 10 — Calendar localization

## Gregorian calendar

Gregorian dates come from the browser `Date` runtime and locale-aware
formatters. “Today” is always local device time; the tear event occurs at exact
local midnight.

## Lunar calendar

Lunar month/day, Gan-Zhi and zodiac information are calculated locally in
`packages/libs/calendar/src/calendar.ts`. This is core functionality and must
not depend on network access.

## Festivals and solar terms

The calendar includes a curated/local calculation layer for lunar festivals,
religious observances, auspicious/inauspicious hours and exact solar-term times.
Christian movable feasts, tabular Islamic dates, major Hebrew calendar
observances and Buddhist/Taoist entries from `lunar-typescript` are included.
These are culturally nuanced: names and observances differ by country, region
and household. The implementation should prefer accurate calculation and clear
labels over broad claims of universal correctness. Islamic entries are
explicitly labelled tabular because local moon sighting can shift observed
dates.

## Zodiac presentation

The zodiac icon is shown only in the Calendar tab of the details modal. It uses
consistent `react-icons/gi` iconography. Do not place the icon back on the main
sheet face without an explicit design decision.

## Validation cautions

- Test dates around lunar new year and leap months.
- Test midnight behavior with timezone changes in mind.
- Do not assume UTC date equality means local date equality.
- Preserve deterministic behavior for a given local date.
