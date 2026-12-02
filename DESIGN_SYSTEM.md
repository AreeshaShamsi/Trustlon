# Trustlon shared design system

Trustlon has one canonical visual foundation: `shared/design-system`, published as
`@trustlon/design-system`. It is based on the original Seller Panel implementation and contains
its tokens, typography, styles, reusable controls, shell layouts and navigation primitives.

## Structure

```text
shared/design-system/
  components/       Seller form controls plus shared UI primitives
  layouts/          Sidebar, drawer, top bar, logo, badges and page headers
  styles/           Seller utility patterns and token stylesheet entrypoints
  tokens/           Palette mappings, spacing, radius, shadows and semantic exports
  lib/              Framework-independent form helpers used by shared controls
  utils/            cn helper
  package.json      @trustlon/design-system exports
```

`packages/shared` remains the separate domain foundation for API-safe types, constants, validators
and utilities. It is intentionally not a visual package.

## Tokens and typography

Palette and semantic CSS variables live in `shared/design-system/styles/tokens/theme.css`. The
Seller warm navy, teal and cream palette is the source of truth; applications consume semantic
utilities and must not add a competing palette. Sora is mapped to headings and Figtree to body text
with system fallbacks. Apps may set semantic variants through `data-theme`, but palette values stay
centralized.

| Token | Role |
| --- | --- |
| `--color-sidebar` / `--color-sidebar-deep` | Navy sidebar gradient endpoints and fallback |
| `--color-sidebar-border` | Translucent white divider and guide |
| `--color-sidebar-label` / `--color-sidebar-icon` | Muted sidebar text and icons |
| `--color-sidebar-hover` / `--color-sidebar-active` | Translucent sidebar overlays |
| `--color-sidebar-on-active` | Active sidebar foreground |
| `--color-sidebar-badge` / `--color-sidebar-on-badge` | Sidebar badge surface and text |
| `--color-sidebar-thumb` | Hover-only scrollbar thumb |

Use `sidebar-surface` on a sidebar root and semantic classes in shared components. Global CSS entry
points are exported as `@trustlon/design-system/index.css`, `utilities.css`, `theme.css`,
`base.css` and `variants.css`.

## Components and usage

The package exports the Seller controls (`Button`, `TextField`, `PasswordField`, `PhoneField`,
`Checkbox`, `Alert`, `Field`, `Dialog`, `MobileField`, `Combobox`, and `ListSelect`) together with
the shared UI primitives and shell (`Sidebar`, `SidebarGroup`, `SidebarItem`, `MobileDrawer`,
`Topbar`, `Logo`, `Badge`, and `PageHeader`). Panel navigation config remains in each app and is
typed by the shared shell types.

Shared controls retain 44px touch targets, visible focus rings, keyboard behavior, and accessible
error messages. Status is never conveyed by color alone.

## Adding an app or component

Add an app under `apps/<name>`, depend on `@trustlon/design-system` and `@trustlon/shared`, import
the shared stylesheet, and add the design-system package to `transpilePackages`. Keep authentication,
API workflows, page composition and business-specific components in the app. Add a reusable visual
component only to `shared/design-system`, export it from the package, and run typecheck, lint and
the affected builds before removing a local implementation.

Do not create another token package, panel-local design-system directory, or direct import from one
panel into another.

## Do and don't

- Do use one primary action per view, sentence case, shared status components and precise errors.
- Do preserve the Seller Panel tokens when adding shared components.
- Don't create panel-local palettes or duplicate shared primitives.
- Don't communicate status through color alone.
- Keep backend database models and server-only fields separate from frontend-safe shared types.
