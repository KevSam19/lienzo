// The app's accent colours: the studio's own palette, picked by the person and
// kept with the theme. Every pair used for text meets WCAG AA in light and dark.

import { h, iconButton } from './ui.js';
import { closePopover, showPopover } from './widgets.js';
import { t } from './i18n.js';

export const ACCENTS = [
  {
    id: 'indigo', nameKey: 'accent.indigo', swatch: '#6366f1',
    light: { strong: '#4338ca', hover: '#3730a3', vivid: '#4f46e5', soft: '#e7e9fc' },
    dark: { strong: '#4338ca', hover: '#3730a3', link: '#a5b4fc', vivid: '#818cf8', soft: '#232a5c' },
  },
  {
    id: 'teal', nameKey: 'accent.teal', swatch: '#14b8a6',
    light: { strong: '#0f766e', hover: '#115e59', vivid: '#0d9488', soft: '#e4f7f4' },
    dark: { strong: '#0f766e', hover: '#115e59', link: '#5eead4', vivid: '#2dd4bf', soft: '#0f3a38' },
  },
  {
    id: 'rose', nameKey: 'accent.rose', swatch: '#f43f5e',
    light: { strong: '#be123c', hover: '#9f1239', vivid: '#e11d48', soft: '#fde8ee' },
    dark: { strong: '#be123c', hover: '#9f1239', link: '#fda4af', vivid: '#fb7185', soft: '#47182a' },
  },
  {
    id: 'amber', nameKey: 'accent.amber', swatch: '#f59e0b',
    light: { strong: '#b45309', hover: '#92400e', vivid: '#d97706', soft: '#fef5e4' },
    dark: { strong: '#b45309', hover: '#92400e', link: '#fcd34d', vivid: '#fbbf24', soft: '#3d2a10' },
  },
  {
    id: 'violet', nameKey: 'accent.violet', swatch: '#8b5cf6',
    light: { strong: '#6d28d9', hover: '#5b21b6', vivid: '#7c3aed', soft: '#ede6fd' },
    dark: { strong: '#6d28d9', hover: '#5b21b6', link: '#c4b5fd', vivid: '#a78bfa', soft: '#2e1f5e' },
  },
  {
    id: 'forest', nameKey: 'accent.forest', swatch: '#22c55e',
    light: { strong: '#15803d', hover: '#166534', vivid: '#16a34a', soft: '#eaf8ef' },
    dark: { strong: '#15803d', hover: '#166534', link: '#86efac', vivid: '#4ade80', soft: '#12351f' },
  },
];

export const ACCENT_IDS = ACCENTS.map((a) => a.id);

/** A known accent id, or indigo (the default). */
export function normalizeAccent(id) {
  return ACCENT_IDS.includes(id) ? id : 'indigo';
}

/** The accent showing right now (read from the document, so it survives redraws). */
export function currentAccent() {
  if (typeof document === 'undefined') return 'indigo';
  return normalizeAccent(document.documentElement.dataset.accent);
}

/** Put an accent on the document; indigo is the default and carries no attribute. */
export function applyAccentTo(el, id) {
  const clean = normalizeAccent(id);
  if (clean === 'indigo') delete el.dataset.accent;
  else el.dataset.accent = clean;
  return clean;
}

/**
 * The accent choices as a group of buttons. Picking one marks it pressed and
 * calls onChange(id). `value` is the accent showing now.
 */
export function accentSwatches({ value = currentAccent(), onChange, testid = 'accent', labels = true } = {}) {
  const group = h('div', { class: `accent-options${labels ? ' labeled' : ''}`, role: 'group', 'aria-label': t('appearance.accent') });
  for (const a of ACCENTS) {
    const on = a.id === value;
    const btn = h('button', {
      type: 'button',
      class: `accent-option${on ? ' on' : ''}`,
      title: t(a.nameKey),
      'aria-label': t(a.nameKey),
      'aria-pressed': String(on),
      'data-accent': a.id,
      'data-testid': `${testid}-${a.id}`,
      onClick: () => {
        for (const b of group.querySelectorAll('.accent-option')) {
          const pressed = b === btn;
          b.classList.toggle('on', pressed);
          b.setAttribute('aria-pressed', String(pressed));
        }
        onChange?.(a.id);
      },
    },
    h('span', { class: 'accent-dot', 'aria-hidden': 'true', style: { '--swatch': a.swatch } }),
    labels ? h('span', { class: 'accent-name' }, t(a.nameKey)) : null);
    group.append(btn);
  }
  return group;
}

/** The header's accent button: opens a small popover with the six choices. */
export function accentButton({ onChange, testid = 'accent-btn' } = {}) {
  const btn = iconButton('paint', t('appearance.accent'), () => {
    // (Clicks on this button never count as "outside" the popover: see widgets.js.)
    if (document.querySelector('.accent-pop')) return closePopover();
    closePopover();
    const pop = h('div', { class: 'popover accent-pop', 'data-for': 'accent', 'data-testid': 'accent-popover' },
      h('p', { class: 'accent-title' }, t('appearance.accent')),
      accentSwatches({
        value: currentAccent(),
        testid: 'accent-choice',
        onChange: (id) => {
          onChange?.(id);
          closePopover();
        },
      }));
    showPopover(pop, btn, { alignRight: true });
    pop.querySelector('button')?.focus();
  }, { class: 'icon-btn accent-open', 'data-testid': testid, 'aria-haspopup': 'true', 'aria-expanded': 'false' });
  return btn;
}
