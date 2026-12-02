export const designTokens = {
  color: {
    panel: 'var(--color-panel)',
    panelDeep: 'var(--color-panel-deep)',
    onPanel: 'var(--color-on-panel)',
    onPanelMuted: 'var(--color-on-panel-muted)',
    focus: 'var(--color-focus)',
    warning: 'var(--color-warning)',
  },
  sidebar: {
    background: 'var(--color-sidebar)',
    backgroundDeep: 'var(--color-sidebar-deep)',
    border: 'var(--color-sidebar-border)',
    label: 'var(--color-sidebar-label)',
    icon: 'var(--color-sidebar-icon)',
    hover: 'var(--color-sidebar-hover)',
    active: 'var(--color-sidebar-active)',
    onActive: 'var(--color-sidebar-on-active)',
    badge: 'var(--color-sidebar-badge)',
    onBadge: 'var(--color-sidebar-on-badge)',
    thumb: 'var(--color-sidebar-thumb)',
  },
} as const;

export type DesignTokens = typeof designTokens;
