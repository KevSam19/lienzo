// The command palette: every action in one searchable list (Ctrl/Cmd+K).
// Filtering is a pure function so it can be tested without a browser.

import { h, dialog, toast } from './ui.js';
import { t } from './i18n.js';

function plain(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

/**
 * Commands matching every word of `query`, in a sensible order: exact and
 * prefix matches on the label first, then word starts, then words in the
 * label, then matches only in the group or keywords. An empty query keeps
 * the original order.
 */
export function filterCommands(commands, query) {
  const list = (commands || []).filter((c) => c && c.label && typeof c.run === 'function');
  const q = plain(query);
  if (!q) return list.slice();
  const words = q.split(/\s+/).filter(Boolean);
  return list
    .map((c, i) => {
      const label = plain(c.label);
      const hay = plain([c.label, c.group, ...(c.keywords || [])].join(' '));
      if (!words.every((w) => hay.includes(w))) return null;
      let score = 5;
      if (label === q) score = 100;
      else if (label.startsWith(q)) score = 60;
      else if (label.split(/\s+/).some((w) => w.startsWith(q))) score = 40;
      else if (label.includes(q)) score = 20;
      return { c, i, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((x) => x.c);
}

/** Open the palette with `commands` ([{ id, label, group, hint?, keywords?, run }]). */
export function openCommandPalette(commands) {
  const body = h('div', { class: 'stack cmd-palette' });
  const search = h('input', {
    type: 'search',
    class: 'cmd-search',
    placeholder: t('palette.search'),
    'aria-label': t('palette.search'),
    autocomplete: 'off',
    spellcheck: 'false',
    'data-testid': 'palette-search',
  });
  const list = h('div', { class: 'cmd-list', role: 'listbox', 'aria-label': t('palette.title'), 'data-testid': 'palette-list' });
  const hint = h('p', { class: 'hint cmd-hint' }, t('palette.hint'));
  let shown = [];
  let active = 0;
  const { close } = dialog(t('palette.title'), body, { testid: 'command-palette' });

  const draw = () => {
    shown = filterCommands(commands, search.value);
    if (active >= shown.length) active = Math.max(0, shown.length - 1);
    list.replaceChildren();
    if (!shown.length) {
      list.append(h('p', { class: 'empty-note' }, t('palette.none')));
      return;
    }
    shown.forEach((c, i) => {
      const item = h('button', {
        type: 'button',
        class: `cmd-item${i === active ? ' on' : ''}`,
        role: 'option',
        'aria-selected': String(i === active),
        'data-testid': `cmd-${c.id}`,
        onClick: () => run(c),
      },
      h('span', { class: 'cmd-label' }, c.label),
      h('span', { class: 'cmd-meta' }, c.hint || c.group || ''));
      list.append(item);
    });
    list.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
  };

  const run = (c) => {
    close();
    try {
      c.run();
    } catch (e) {
      toast(String(e?.message || e), 'error');
    }
  };

  const move = (step) => {
    if (!shown.length) return;
    active = (active + step + shown.length) % shown.length;
    const items = [...list.querySelectorAll('.cmd-item')];
    items.forEach((el, i) => {
      el.classList.toggle('on', i === active);
      el.setAttribute('aria-selected', String(i === active));
    });
    items[active]?.scrollIntoView({ block: 'nearest' });
  };

  search.addEventListener('input', () => {
    active = 0;
    draw();
  });
  search.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      move(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      active = 0;
      draw();
    } else if (e.key === 'End') {
      e.preventDefault();
      active = Math.max(0, shown.length - 1);
      draw();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (shown[active]) run(shown[active]);
    }
  });

  body.append(search, list, hint);
  draw();
  search.focus();
  return { close, search, list };
}
