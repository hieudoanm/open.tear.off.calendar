# Assets

Brand and social-image sources for Open Tear-Off Calendar.

| Path             | Purpose                                                                  |
| ---------------- | ------------------------------------------------------------------------ |
| `branding/svg/`  | Editable SVG masters                                                     |
| `branding/png/`  | Generated PNG rasters committed for downstream use                       |
| `demo/`          | Captured product demonstration videos                                    |
| `svg-to-png.sh`  | Rasterise SVG masters with `rsvg-convert`                                |
| `sync-assets.sh` | Sync browser, PWA, logo and social assets into `packages/landing/public` |

Run `make assets` from the repository root after editing a vector master.
