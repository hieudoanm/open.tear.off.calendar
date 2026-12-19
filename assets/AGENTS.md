# Asset notes

`assets/branding/svg/` contains the editable vector masters. Generated rasters
live in `assets/branding/png/`; do not edit PNGs directly.

## Commands

```bash
./assets/svg-to-png.sh   # regenerate PNG outputs (requires rsvg-convert)
./assets/sync-assets.sh  # copy web icons into packages/landing/public
./assets/mp4-to-gif.sh   # convert videos to optimized GIFs (requires ffmpeg)
make assets              # run both branding commands
make demo-gif            # regenerate demo/tear-off.gif from demo/tear-off.mp4
```

## Conventions

- The brand is monochrome: black `#111111`, white `#ffffff` and neutral greys.
  Colour is reserved for semantic application states, not brand decoration.
- The glyph is `PiCalendar` from `react-icons/pi` (Phosphor); do not replace it
  with a hand-drawn calendar glyph.
- Keep the glyph flat, geometric and high-contrast.
- Update both the light `logo.svg` and inverse `logo-dark.svg` when changing the
  glyph.
- After changing a master SVG, run `make assets` and verify the generated PWA
  icons still have transparent-free, rounded-square silhouettes.
