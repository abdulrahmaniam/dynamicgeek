# Dynamic Geek visual system

The site presents Dynamic Geek as an independent software development studio. Deep teal and cool off-white carry the layout; pale sage supports large identity surfaces. The citron in the existing logo is reserved for key actions and small areas of emphasis.

## Principles

- Lead with a plain software offer, then show real projects connected to the studio.
- Put the original logo and actual work in view early. Avoid generic office photography and invented product imagery.
- Keep sections spacious and copy short. Give the original mark one memorable dimensional moment; supporting motion stays quieter than the content.
- Preserve readable contrast, visible keyboard focus, and a layout that collapses cleanly to phone width.

## Tokens

- Deep teal: `#102A29` for primary type and dark surfaces.
- Citron: `#E3E87A` for primary actions and selective emphasis.
- Cool off-white: `#F5F7F3` for main backgrounds; pale sage: `#C9DCCF` for identity panels; white: `#ffffff` for form controls.
- Line: `#C9D5CB`; muted type: `#4A6058`.
- Typeface: self-hosted Manrope variable via `@fontsource-variable/manrope`.
- Panels use crisp corners and a deliberate editorial grid.
- The homepage mark is rendered as a layered Three.js object with a slow autonomous turn and pointer response. Service and work surfaces use small CSS depth cues on hover. The 3D scene pauses offscreen or in a hidden tab, falls back to the PNG mark if WebGL is unavailable, and remains still when reduced motion is requested.

## Surfaces

- Home: dark typographic hero with the dimensional studio mark, selected work, services, process, contact.
- Work: two independent projects connected to the studio, followed by an honestly labelled older app.
- Services: digital products, custom web applications, then websites.
- Studio: the studio's focus and project approach.
- Contact: always-editable project inquiry; Supabase submission when configured at build time, prepared email fallback otherwise.


