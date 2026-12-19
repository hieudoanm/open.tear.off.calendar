# 03 — Visual design

## Principles

The design follows the repository's monochrome-first interpretation of the “AI
unslop” rules: remove filler, establish clear hierarchy, use real product UI,
keep icons consistent and reserve animation for feedback.

## Colour

- Primary surfaces: black `#111111` and white.
- Supporting surfaces: neutral greys.
- The default accent is monochrome; users may choose red, blue or green accents.
- Accent colour identifies interactive chrome rather than status or severity.
- No brand gradient and no decorative colour palette beyond the selected accent.

## Shape and spacing

- Buttons are fully rounded.
- The interface is flat; shadows are either absent or restrained structural
  cues.
- The outer calendar surface fills the viewport. Inner readability is controlled
  by spacing and the centered narrow content measure.
- Quarter-radius relationships should remain consistent when nested cards are
  introduced.

## Typography

- Large date numerals use tabular lining behaviour where available.
- Noto Sans families provide Latin/Vietnamese, Korean, Japanese, Simplified
  Chinese and Traditional Chinese coverage.
- Monospace is reserved for technical values such as coordinates or diagnostic
  data.

## Imagery

The dynamic backdrop is seeded by date and rendered grayscale underneath the
flat sheet surface. It enhances the physical object without reducing legibility.
A generated flat SVG fallback remains available when image loading fails.

## Accessibility

- Contrast should meet WCAG AA for primary text.
- Interactive controls need visible labels and focus states.
- Motion should remain brief; avoid continuous animation.
- Text must remain legible when system font scaling is increased.
