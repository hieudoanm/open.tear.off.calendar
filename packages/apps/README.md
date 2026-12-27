# packages/apps — open.tear.off.calendar applications

Mobile shell for the offline-first vertical tear-off calendar for retired phones
and tablets.

## Platforms

| Path                            | App                                                                         | Status |
| ------------------------------- | --------------------------------------------------------------------------- | ------ |
| [`mobile/tauri`](mobile/tauri/) | Tear-off calendar for Android/iOS — Tauri 2 shell wrapping the static build | active |

Future platforms slot in as sibling directories — `apps/mobile/…`,
`apps/desktop/<toolkit>/` — without touching shared logic.

## Conventions

- Shared logic lives outside the apps layer — clients are thin shells that wire
  UI events to it, never reimplement domain behavior.
- Desktop packaging artifacts (`.app` bundles, DMGs, installers) are built
  per-app and published through the repo's release automation.
- Branding comes from the canonical sources in
  [`assets/branding/`](../../../assets/branding/) — never hand-edit generated
  icons or hand-draw replacements.
- No telemetry or analytics in any client.

## See also

- [`docs/04-architecture.md`](../../../docs/04-architecture.md) — how apps,
  shared logic and the landing site fit together
- [`packages/landing/`](../landing/) — the product landing site
