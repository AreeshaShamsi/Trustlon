# Trustlon design system

Sidebar tokens are defined only in `packages/design-tokens/src/theme.css` and map the shared shell to the warm navy theme.

| Token | Role |
| --- | --- |
| `--color-panel` / `--color-panel-deep` | Navy gradient endpoints |
| `--color-on-panel` / `--color-on-panel-muted` | Sidebar text and muted text |
| `--color-sidebar` / `--color-sidebar-deep` | Navy gradient endpoints and solid fallback |
| `--color-sidebar-border` | Translucent white divider and guide |
| `--color-sidebar-label` / `--color-sidebar-icon` | Muted rest-state text and icons |
| `--color-sidebar-hover` / `--color-sidebar-active` | Translucent white hover and active overlays |
| `--color-sidebar-badge` / `--color-sidebar-on-badge` | Neutral badge surface and white text |
| `--color-sidebar-thumb` | Hover-only scrollbar thumb |

Change sidebar colors in the design-tokens package only; shared UI components consume semantic utilities.
