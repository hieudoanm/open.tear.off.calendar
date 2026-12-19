# Assets

Brand and social-image sources for Open Tear-Off Calendar.

| Path             | Purpose                                                                    |
| ---------------- | -------------------------------------------------------------------------- |
| `branding/svg/`  | Editable SVG masters                                                       |
| `branding/png/`  | Generated PNG rasters committed for downstream use                         |
| `demo/`          | Captured product screenshots and demonstration videos                      |
| `svg-to-png.sh`  | Rasterise SVG masters with `rsvg-convert`                                  |
| `sync-assets.sh` | Sync browser, PWA, logo and social assets into `packages/landing/public`   |
| `mp4-to-gif.sh`  | Convert an MP4 into an optimized GIF with `ffmpeg` and optional `gifsicle` |

Run `make assets` from the repository root after editing a vector master. Run
`make demo-gif` after replacing `demo/tear-off.mp4` to regenerate
`demo/tear-off.gif`.

Current demo captures use a 768×1024 tablet viewport with the red accent scheme:
`demo/calendar.png` is the static screenshot, `demo/tear-off.mp4` is the master
video and `demo/tear-off.gif` is the 480×640 README derivative.
