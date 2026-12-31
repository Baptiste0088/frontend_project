import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

let server, getAssignments, practiceLink;
before(async () => {
  server = await createServer({
    configFile: false, appType: 'custom',
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  ({ getAssignments } = await server.ssrLoadModule('/src/lib/wordAssignments.js'));
  ({ practiceLink } = await server.ssrLoadModule('/src/lib/learning.js'));
});
after(async () => { await server?.close(); });

test('sidebar hides outline numbering and preserves meaningful numbers', async () => {
  const { sidebarLessonLabel } = await server.ssrLoadModule('/src/lib/publishedLessons.js');
  for (const prefix of ['1.1 ', '1.22 ', '1.3. ', '2.4.1 – ', '3.2: ', '1) ', '2. ']) {
    assert.equal(sidebarLessonLabel(prefix + 'Sketching wireframes'), 'Sketching wireframes');
  }
  for (const title of ['3D design', '2.5D graphics', 'HTML 5', '2024 projects', '1.22']) {
    assert.equal(sidebarLessonLabel(title), title);
  }
});

test('subject practice uses the assigned workspace and preserves the selected trade', async () => {
  const { exercisesOnPage } = await server.ssrLoadModule('/src/lib/learning.js');
  for (const editor of ['photopea', 'worksheet', 'wireframe', 'git', 'html']) {
    const block = { type: 'practice', id: 'activity', instructions: 'Test', workspace: { editor } };
    const activities = exercisesOnPage({ published_blocks: [block] }, 'Subject');
    assert.equal(activities.length, 1);
    const link = url(practiceLink(activities[0], 'subject', 'page', null, 'swd'));
    assert.equal(link.pathname, editor === 'html' ? '/code-runner/' : '/compiler/');
    assert.equal(link.searchParams.get('app'), editor);
    assert.equal(link.searchParams.get('trade'), 'swd');
    assert.equal(link.searchParams.get('block'), 'activity');
    if (editor === 'html') assert.equal(activities[0].starter.code, '');
  }
  const pair = [{ type: 'code', language: 'nodejs' }, { type: 'practice', id: 'js' }];
  assert.equal(exercisesOnPage({ published_blocks: pair }, 'Javascript')[0].app, 'code');
  assert.equal(exercisesOnPage({ published_blocks: pair.slice(1) }, 'VUE.JS')[0].app, 'html');
});

const first = { occupation_id: 'rtb', level_id: '5', trade_id: 'first' };
const added = { occupation_id: 'rtb', level_id: '4', trade_id: 'added' };
const enrollment = { ...first, learning_paths: [first, added] };
const url = path => new URL(path, 'https://example.test');
const code = { type: 'practice', app: 'code', id: 'task' };

function fixture(t, preferences = {}) {
  const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, value: { getItem: key => preferences[key] ?? null },
  });
  t.after(() => {
    if (storage) Object.defineProperty(globalThis, 'localStorage', storage);
    else delete globalThis.localStorage;
  });
  const calls = [];
  const routes = {
    '/api/learning/admin/curriculum': { paths: [added] },
    '/api/trades/first/languages': { languages: [{ id: 'other', name: 'Other' }] },
    '/api/trades/added/languages': { languages: [{ id: 'php', name: 'PHP' }] },
    '/api/languages/php/chapters': { chapters: [{ id: 'chapter', name: 'Intro' }] },
    '/api/chapters/chapter/pages': { pages: [
      { id: 'p1', chapter_id: 'chapter', page_number: 1, is_published: true,
        published_blocks: [{ type: 'code', id: 'starter', language: 'php' },
          { type: 'practice', id: 'task' }, { type: 'excel', id: 'sheet' }] },
      { id: 'p2', chapter_id: 'chapter', page_number: 2, is_published: true, published_blocks: [] },
    ] },
  };
  t.mock.method(globalThis, 'fetch', async input => {
    const path = url(input).pathname;
    calls.push(path);
    assert.ok(routes[path], 'Unexpected request to ' + path);
    return Response.json(routes[path]);
  });
  return calls;
}

test('a later trade stays selected through practice, Office and the next page', async t => {
  const calls = fixture(t, { gcaSelectedLearningPath: 'rtb:5:first' });
  const link = practiceLink(code, 'php', 'p1', '', 'added');
  const [task] = await getAssignments(enrollment, url(link).searchParams);
  assert.equal(calls[0], '/api/trades/added/languages');
  assert.equal(task.block.starter.language, 'php');
  assert.equal(url(task.pageUrl).searchParams.get('trade'), 'added');
  assert.equal(url(task.nextUrl).searchParams.get('trade'), 'added');
  const [sheet] = await getAssignments(enrollment, url(task.nextUrl).searchParams);
  assert.equal(sheet.block.type, 'excel');
  assert.equal(url(sheet.nextUrl).searchParams.get('page'), 'p2');
  assert.equal(url(sheet.nextUrl).searchParams.get('trade'), 'added');
});

test('old links prefer the selected path, then fall back only to enrolled trades', async t => {
  const prefs = { gcaSelectedLearningPath: 'rtb:4:added', gcaSelectedTrade: 'first' };
  const calls = fixture(t, prefs);
  const params = url(practiceLink(code, 'php', 'p1')).searchParams;
  assert.equal((await getAssignments(enrollment, params))[0].tradeId, 'added');
  assert.equal(calls[0], '/api/trades/added/languages');
  prefs.gcaSelectedLearningPath = 'rtb:5:first';
  calls.length = 0;
  assert.equal((await getAssignments(enrollment, params))[0].tradeId, 'added');
  assert.deepEqual(calls.slice(0, 2), ['/api/trades/first/languages', '/api/trades/added/languages']);
});

test('removed paths and arbitrary trade parameters cannot add access', async t => {
  const calls = fixture(t, { gcaSelectedTrade: 'added' });
  const params = url(practiceLink(code, 'php', 'p1', '', 'added')).searchParams;
  assert.deepEqual(await getAssignments({ ...first, learning_paths: [first] }, params), []);
  assert.deepEqual(await getAssignments(null, params), []);
  assert.deepEqual(calls, ['/api/trades/first/languages']);
});

test('older enrollments still work with single or multiple trades', async t => {
  fixture(t, { gcaSelectedTrade: 'added' });
  for (const data of [added, { ...first, trades: [{ id: 'first' }, { id: 'added' }] },
    { ...first, trade_ids: ['first', 'added'] }]) {
    const params = url(practiceLink(code, 'php', 'p1')).searchParams;
    assert.equal((await getAssignments(data, params))[0].tradeId, 'added');
  }
});

test('admin preview uses its validated path independently of learner selection', async t => {
  fixture(t);
  const params = url(practiceLink(code, 'php', 'p1', 'rtb/4/added', 'first')).searchParams;
  const [task] = await getAssignments(first, params);
  assert.equal(task.preview, 'rtb/4/added');
  assert.equal(url(task.nextUrl).searchParams.has('trade'), false);
  params.set('preview', 'rtb/4/unknown');
  await assert.rejects(getAssignments(enrollment, params), /admin preview/);
});
