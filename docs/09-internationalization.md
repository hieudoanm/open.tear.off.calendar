# 09 — Internationalization

## Supported locales

- English (`en`)
- Vietnamese (`vi`)
- German (`de`)
- French (`fr`)
- Italian (`it`)
- Korean (`ko`)
- Japanese (`ja`)
- Simplified Chinese (`zh-CN`)
- Traditional Chinese (`zh-TW`)

## Runtime behavior

Initial language is inferred from browser language. The user can override it in
the Calendar tab. The selection persists in localStorage under
`open-tear-off-calendar:locale` and survives reloads.

## Message ownership

`packages/libs/calendar/src/i18n.ts` owns locale metadata and messages. Panels
receive a `messages` object rather than importing translation state directly;
this keeps rendering testable and makes missing keys easier to audit.

## Fonts

`next/font/google` loads Noto Sans variants covering Latin/Vietnamese, Korean,
Japanese, Simplified Chinese and Traditional Chinese. When adding another
locale, first verify script coverage and then update the font subset/family
strategy deliberately.

## Regional calendar names

Zodiac names are localized through `zodiacMessage()`. Lunar structure remains
the same across locales; the goal is understandable labeling, not pretending
that every locale uses identical printed-calendar conventions.

## Adding a locale

1. Add locale metadata and translations.
2. Verify date formatting in the browser.
3. Verify font rendering for representative text.
4. Add/adjust deterministic tests if translation selection logic changes.
