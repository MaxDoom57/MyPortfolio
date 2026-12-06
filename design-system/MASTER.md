# Design System — sandaruwanrathnayaka.com (MASTER)

Source of truth for every page. Page-specific overrides go in `design-system/pages/<page>.md`.

## Direction
- **Theme reference:** the official .NET website (dotnet.microsoft.com): its palette, Segoe UI type, 8px radii, colour-coded cards, purple CTAs. We follow the *system*, not the logo: never use the .NET or Microsoft logos.
- **Pattern (ui-ux-pro-max):** Trust & Authority + Conversion → credibility hero → proof (stats, research, products) → solution (expertise, case studies) → clear CTA path.
- **Style:** Accessible & professional. Light + dark, both designed together. Avoid playful styling and neon purple-to-pink "AI" gradients; gradients are restrained (midnight → brand purple).
- **Signature:** the blueprint → production scroll stage, the only place blueprint grid styling appears.
- **Positioning:** .NET first. C# / ASP.NET Core / Azure always lead; React, Next.js and Flutter are listed as supporting skills.

## Colour tokens (from dotnet.microsoft.com)
| Token | Light | Dark |
|---|---|---|
| `--bg` | `#ffffff` | `#1b1a1f` |
| `--surface` (alt sections) | `#f5f5f5` | `#232227` |
| `--surface-tint` | `#f4f1fd` | `#231d38` |
| `--card` | `#ffffff` | `#2a2930` |
| `--text` | `#1b1b1b` | `#ffffff` |
| `--text-2` | `#424242` | `#d6d6d6` |
| `--muted` | `#5f5f5f` | `#adadad` |
| `--border` | `#e0e0e0` | `#3d3c44` |
| `--primary` (CTA, links) | `#512bd4` | `#ac99ea` |
| `--primary-hover` | `#4122aa` | `#b9aaee` |
| `--on-primary` | `#ffffff` | `#1b1b1b` |
| Brand scale | tint-20 `#9780e5`, tint-30 `#b9aaee`, shade-20 `#311a7f`, shade-30 `#201155`, midnight `#190649` | same |
| Card accents | purple `#512bd4`, magenta `#e666cc`, cyan `#53ceda`, blue `#0078d4` | lighter tints |

Contrast: text tokens ≥ 4.5:1 on their backgrounds; accent colours are decorative only (borders and icons), never body text.

## Typography
- UI/body: `"Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif` (the same stack as .NET; no web-font download).
- Code/labels: `"Cascadia Code", "JetBrains Mono", Consolas, monospace` (sparingly).
- Scale: 14 / 16 / 18 / 20 / 24 / 32 / 40 / 56 / 68. Body 17px, line-height 1.6. Headings 600–700, tracking −0.01 to −0.02em.

## Shape, spacing, elevation
- Radius: 8px for buttons and inputs, 12px for cards, 16px for feature panels.
- Spacing: 8pt scale, spacious density; sections 96–128px apart.
- Elevation: border first; shadow only on hover (`0 8px 24px -12px`).
- Container: 1200px max, 16–40px gutters.

## Motion
- Reveal: opacity + translateY(16px), 400ms, staggered 60ms per item.
- Hover: 150–200ms colour and border; lift 2px on cards.
- All motion off under `prefers-reduced-motion`.

## Accessibility checklist
Skip link, visible 3px focus ring in `--primary`, 44px targets, heading order, `aria-hidden` on decorative icons, labelled icon buttons, no colour-only meaning.
