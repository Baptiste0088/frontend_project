const pendingKey = 'gcaPendingLesson';
let openingLogin = false;

function read(storage, key) {
  try { return JSON.parse(storage.getItem(key)); } catch { return null; }
}

export function learnerId(user, enrollment) {
  return user?.uuid || enrollment?.user_uuid || enrollment?.id || '';
}

function currentDestination() {
  const params = new URLSearchParams(location.search);
  return Object.fromEntries(['language', 'page', 'block', 'preview', 'trade'].map(key => [key, params.get(key)]));
}

export function clearLearningSession() {
  for (const key of ['gcaAuthToken', 'gcaEnrollment', 'gcaUser']) localStorage.removeItem(key);
}

export function goToLearningLogin(token, assignment, requestOwner) {
  // A late response from a previous session must never sign out a newer session.
  const activeToken = localStorage.getItem('gcaAuthToken');
  if (openingLogin) return;
  if (activeToken && activeToken !== token) {
    location.replace('/');
    return;
  }
  openingLogin = true;
  const owner = assignment?.owner || requestOwner || learnerId(read(localStorage, 'gcaUser'), read(localStorage, 'gcaEnrollment'));
  const target = assignment ? { language: assignment.languageId, page: assignment.pageId,
    block: assignment.block.id, preview: assignment.preview, trade: assignment.tradeId } : currentDestination();
  try { sessionStorage.setItem(pendingKey, JSON.stringify({ ...target, owner })); }
  catch { /* Login can still resume from the learner's saved progress. */ }
  clearLearningSession();
  location.replace('/?signin=1');
}

export function needsLearningLogin() {
  if (localStorage.getItem('gcaAuthToken')) return false;
  const { page, language, block, preview } = currentDestination();
  const home = location.pathname === '/';
  if (home && new URLSearchParams(location.search).has('course')) return Boolean(block || preview);
  if (home) return Boolean(page || language || preview || localStorage.getItem('gcaEnrollment') || localStorage.getItem('gcaUser'));
  return /^\/(compiler|code-runner)(\/index\.html|\/)?$/.test(location.pathname) && Boolean(block || preview);
}

export function pendingLesson(owner) {
  const target = read(sessionStorage, pendingKey);
  return target && (!target.owner || target.owner === owner) ? target : null;
}

export function forgetPendingLesson() {
  sessionStorage.removeItem(pendingKey);
}

export function lastLesson(owner) {
  return read(localStorage, 'gcaLastLesson:' + owner);
}

export function rememberLesson(owner, language, page) {
  if (owner && language && page) {
    try { localStorage.setItem('gcaLastLesson:' + owner, JSON.stringify({ language, page })); }
    catch { /* Server progress remains available when browser storage is full. */ }
  }
}
