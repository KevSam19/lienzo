// The command palette's search and ordering, as a pure function.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterCommands } from '../../src/app/commands.js';

const run = () => {};
const commands = [
  { id: 'save', label: 'Save file', group: 'Design', run },
  { id: 'share', label: 'Share', group: 'Design', run },
  { id: 'theme', label: 'Switch light / dark', group: 'Appearance', run, keywords: ['theme', 'night'] },
  { id: 'rulers', label: 'Toggle rulers', group: 'View', run },
  { id: 'teal', label: 'Accent: Teal', group: 'Appearance', run, keywords: ['accent', 'color', 'teal'] },
  { id: 'home', label: 'Back to designs', group: 'App', run },
  { id: 'inspire', label: 'Inspire me', group: 'Design', run, keywords: ['random', 'template', 'plantilla'] },
  { id: 'broken', label: 'No action' }, // no run: never offered
  { id: 'nameless', run },
];
const ids = (q) => filterCommands(commands, q).map((c) => c.id);

test('an empty query lists every runnable command in order', () => {
  assert.deepEqual(ids(''), ['save', 'share', 'theme', 'rulers', 'teal', 'home', 'inspire']);
  assert.deepEqual(ids('   '), ids(''));
  assert.deepEqual(ids(undefined), ids(''));
});

test('exact and prefix label matches come before word starts, then words inside', () => {
  assert.deepEqual(ids('share'), ['share']);
  const pick = [
    { id: 'inside', label: 'Realign now', run },
    { id: 'word', label: 'Auto align', run },
    { id: 'prefix', label: 'Alignment', run },
    { id: 'exact', label: 'Align', run },
  ];
  assert.deepEqual(filterCommands(pick, 'align').map((c) => c.id), ['exact', 'prefix', 'word', 'inside']);
  // "teal" is a prefix of the word after "Accent:" and a keyword.
  assert.deepEqual(ids('teal'), ['teal']);
  // "dark" is in "Switch light / dark" only.
  assert.deepEqual(ids('dark'), ['theme']);
});

test('matches are case- and accent-insensitive, including non-English keywords', () => {
  assert.deepEqual(ids('INSPIRE'), ['inspire']);
  assert.deepEqual(ids('plantilla'), ['inspire']);
  assert.deepEqual(ids('tEmPlAtE'), ['inspire']);
  assert.deepEqual(ids('zzz'), []);
});

test('every word must match somewhere in label, group or keywords', () => {
  assert.deepEqual(ids('toggle rulers'), ['rulers']);
  assert.deepEqual(ids('view rulers'), ['rulers']);
  assert.deepEqual(ids('accent teal'), ['teal']);
  // Words can match different fields of the same command (group + label).
  assert.deepEqual(ids('design save'), ['save']);
  assert.deepEqual(ids('appearance save'), []);
  // Two words in different commands don't count.
  assert.deepEqual(ids('rulers save'), []);
});

test('group and keyword matches work on their own and keep original order', () => {
  assert.deepEqual(ids('appearance'), ['theme', 'teal']);
  assert.deepEqual(ids('night'), ['theme']);
  assert.deepEqual(ids('color'), ['teal']);
  assert.deepEqual(ids('random'), ['inspire']);
  assert.deepEqual(ids('back'), ['home']);
});

test('missing or malformed command lists are safe', () => {
  assert.deepEqual(filterCommands(null, 'x'), []);
  assert.deepEqual(filterCommands([null, {}, { label: 'x' }, { run }], 'x'), []);
});
