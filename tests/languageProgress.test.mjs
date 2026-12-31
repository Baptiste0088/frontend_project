import assert from 'node:assert/strict';
import test from 'node:test';
import { progressByLanguage } from '../src/lib/languageProgress.js';

const catalog = {
  languages: [{ id: 'php' }, { id: 'sql' }, { id: 'empty' }],
  chapters: {
    php: [{ id: 'syntax' }, { id: 'oop' }],
    sql: [{ id: 'queries' }],
    empty: [{ id: 'theory' }],
  },
};

const saved = {
  total: 16, completed: 10, remaining: 6,
  chapters: {
    syntax: { total: 1, completed: 1 },
    oop: { total: 3, completed: 0 },
    queries: { total: 3, completed: 2 },
    otherTrade: { total: 9, completed: 7 },
  },
};

test('uses exercise totals for each language, excluding unrelated chapters', () => {
  const result = progressByLanguage(catalog, saved);
  assert.deepEqual(result.get('php'), { total: 4, completed: 1, remaining: 3, percent: 25 });
  assert.deepEqual(result.get('sql'), { total: 3, completed: 2, remaining: 1, percent: 66 });
  assert.deepEqual(result.get('empty'), { total: 0, completed: 0, remaining: 0, percent: 0 });
});

test('a saved submission updates only languages containing its chapter', () => {
  const updated = { ...saved, chapters: { ...saved.chapters, queries: { total: 3, completed: 3 } } };
  const result = progressByLanguage(catalog, updated);
  assert.equal(result.get('sql').percent, 100);
  assert.equal(result.get('php').percent, 25);
});

test('shared chapters count once per language and the previous trade is cleared', () => {
  const next = {
    languages: [{ id: 'web' }, { id: 'data' }],
    chapters: { web: [{ id: 'syntax' }, { id: 'syntax' }], data: [{ id: 'syntax' }, { id: 'queries' }] },
  };
  const result = progressByLanguage(next, saved);
  assert.equal(result.has('php'), false);
  assert.equal(result.get('web').total, 1);
  assert.equal(result.get('data').percent, 75);
});

test('never displays overall progress while loading or without chapter data', () => {
  assert.equal(progressByLanguage(null, saved).size, 0);
  assert.equal(progressByLanguage(catalog, null).size, 0);
  assert.equal(progressByLanguage(catalog, { total: 1, completed: 1 }).size, 0);
});
