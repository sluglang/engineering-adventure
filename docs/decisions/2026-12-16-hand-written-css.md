# Hand-written CSS from the Stitch design tokens

Status: Accepted

## Context

The Stitch export styles every page with the Tailwind CDN, Google Fonts and a
Material Symbols icon font, and loads artwork from Google-hosted URLs. The
brief (§21) forbids Node at deploy time, external CSS CDNs, external font
services and Google-hosted assets, and requires everything to be bundled.

## Decision

Write one stylesheet by hand from the design system's tokens, using CSS custom
properties with a dark default and a `html.light` variant. Bundle the fonts as
woff2 files and draw icons as an inline SVG sprite, all under `assets/`. Do not
compile Tailwind, even once, as a development step.

## Consequences

The toolchain stays Slug-only. Mockup pages are re-expressed rather than
copied, so each page needs its own CSS and markup work. The Slug brand files
in the Stitch export are not this application's identity and are not used.

## Migration

None.
