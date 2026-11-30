# Trustlon seller verification design system

Trustlon is a calm, security-led onboarding experience for Indian brands selling through B2C direct, hyperlocal dealers, franchise stores, B2B bulk and affiliates. The onboarding logic and eight-step flow remain unchanged while this system uses a light warm-blue and white theme.

## Color architecture

Colors are defined one time in `design-system/tokens.css`. Components use semantic tokens only. The file has two layers: raw palette tokens, then semantic tokens built from that palette. Change colors only in the palette block.

| Palette token | Role |
| --- | --- |
| `navy-950` | Deep panel text and overlay base |
| `navy-900` | Deep panel gradient end |
| `navy-800` | Left panel background |
| `navy-700` | Primary actions |
| `navy-600` | Hover state |
| `navy-500` | Focus ring |
| `navy-200` | Muted text on the panel |
| `navy-100` | Strong soft blue fills |
| `navy-50` | Helper and selected fills |
| `white` | Cards and on-panel text |
| `grey-50` | Page background and neutral chip fill |
| `grey-200` | Borders and disabled background |
| `grey-300` | Strong borders and dashed upload borders |
| `grey-500` | Placeholder and disabled text |
| `grey-600` | Muted body text |
| `grey-900` | Main text |
| `amber-500` / `amber-100` | Current step marker and key highlight |
| `green-700` / `green-100` | Verified and success states |
| `orange-700` / `orange-100` | Mismatch and warning states |
| `red-700` / `red-100` | Failed and error states |

## Contrast pairs and states

Main text uses `color-text` on `color-surface` or `color-bg`. Primary controls use `color-on-primary` on `color-primary`; panel copy uses `color-on-panel` and `color-on-panel-muted` on `color-panel`. Helper text uses `color-text-muted` on white. Verification chips always pair an icon and text with a visible border: Not started uses neutral, Checking uses primary, Verified uses success, Mismatch uses warning, and Failed uses error.

## Components and responsive rules

Inputs are 52px high with labels above, 12px radius, helper text and inline states. Upload dropzones use a 1.5px dashed strong border and a 5 MB PDF/JPG/PNG hint. The form card uses a 20px radius, hairline border and one soft blue-tinted shadow. Desktop keeps the 420px step panel and helper rail; tablet collapses to a top progress header; mobile uses one column, 16px gutters and a safe-area-aware action bar.

## How to re-theme

Edit only the warm navy palette block (`navy-*`, greys, amber and status colors) in `design-system/tokens.css`. Do not add raw colors to `globals.css` or `page.tsx`; semantic tokens are the only color API for components.
