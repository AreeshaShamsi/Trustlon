const fs = require('node:fs');
const path = require('node:path');
const theme = fs.readFileSync(path.join(__dirname, '..', 'shared', 'design-system', 'styles', 'tokens', 'theme.css'), 'utf8');
const required = ['--color-panel', '--color-panel-deep', '--color-on-panel', '--color-on-panel-muted', '--color-focus', '--color-warning', '--color-sidebar', '--color-sidebar-deep', '--color-sidebar-border', '--color-sidebar-label', '--color-sidebar-icon', '--color-sidebar-hover', '--color-sidebar-active', '--color-sidebar-on-active', '--color-sidebar-badge', '--color-sidebar-on-badge', '--color-sidebar-thumb'];
const old = ['--sidebar-bg', '--sidebar-border', '--sidebar-label', '--sidebar-icon', '--sidebar-hover', '--sidebar-active', '--sidebar-on-active', '--sidebar-badge', '--sidebar-on-badge', '--sidebar-scroll-thumb'];
const missing = required.filter((token) => !theme.includes(token));
const leftovers = old.filter((token) => new RegExp(`(?:^|[\\s;{])${token.replaceAll('-', '\\-')}\\s*:`).test(theme));
if (missing.length || leftovers.length) { if (missing.length) console.error(`Missing design tokens: ${missing.join(', ')}`); if (leftovers.length) console.error(`Old sidebar tokens remain: ${leftovers.join(', ')}`); process.exit(1); }
console.log('Design tokens check passed.');
