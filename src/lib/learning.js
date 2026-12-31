import { practiceSteps } from './practiceSteps';
import { wordActivities, wordChapterId, wordPracticeNumber } from './wordPractice';
import { goToLearningLogin } from './learningSession';
import { checkedWordFile } from './checkedWordFiles';
import { htmlPracticeStarter } from './htmlPracticeChecks';
import { enrollmentLearningPaths, preferredLearningPath } from './learningPaths';

export async function learningRequest(path, { assignment, requestOwner, saveInterruptedWork, ...options } = {}) {
  const token = localStorage.getItem('gcaAuthToken');
  const { API_BASE_URL } = await import('./api');
  const response = await fetch(API_BASE_URL + '/api/learning/' + path, {
    ...options, headers: { ...options.headers, Authorization: 'Bearer ' + (token || '') },
  });
  if (response.status === 401 && !options.signal?.aborted) {
    if (saveInterruptedWork) await saveInterruptedWork();
    goToLearningLogin(token, assignment, requestOwner);
    throw new Error('Opening learner login…');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof data.detail === 'string' ? data.detail : data.message || 'The learning service is unavailable. Please try again.');
  return data;
}

export function interruptedWorkKey(assignment) {
  return JSON.stringify(['sign-in-draft', assignment.owner, assignment.key, assignment.publishedAt]);
}

export function previewKey(path) {
  return [path.occupation_id, path.level_id, path.trade_id].join('/');
}

export async function practiceTrades(params, enrollment, signal) {
  if (!params.has('preview')) {
    const paths = enrollmentLearningPaths(enrollment);
    const current = preferredLearningPath(paths, params.get('trade'));
    if (!current?.trade_id) return [];
    // Older exercise links only identify the language, page and block.
    if (!params.get('language')) return [current.trade_id];
    return [...new Set([current.trade_id, ...paths.map(path => path.trade_id).filter(Boolean)])];
  }
  const { paths } = await learningRequest('admin/curriculum', { signal });
  const selected = paths.find(path => path.trade_id && previewKey(path) === params.get('preview'));
  if (!selected) throw new Error('Choose an available trade in the admin preview.');
  return [selected.trade_id];
}

export function exercisesOnPage(page, languageName) {
  const blocks = page.published_blocks || [];
  const activities = [];
  for (const [index, block] of blocks.entries()) {
    if (!['word', 'excel', 'powerpoint', 'code', 'practice'].includes(block.type)) continue;
    if (block.type === 'code' && blocks[index + 1]?.type === 'practice') continue;
    const legacy = page.chapter_id === wordChapterId && wordPracticeNumber(block);
    if (legacy) {
      activities.push({ ...block, type: 'word', template: 'club-notice', instructions: wordActivities[legacy - 1].steps.join('\n'), checks: [] });
      continue;
    }
    const starter = block.type === 'code' ? block : block.type === 'practice' && blocks[index - 1]?.type === 'code' ? blocks[index - 1] : null;
    if (block.workspace && block.workspace.editor !== 'html') {
      activities.push({ ...block, app: block.workspace.editor });
    } else if (starter) {
      activities.push({ ...block, app: 'code', starter, instructions: block.instructions || 'Run the program and inspect its result.' });
    } else if (block.workspace?.editor === 'html' || (block.type === 'practice' && ['html', 'css', 'javascript', 'react', 'react.js', 'vue', 'vue.js'].includes(languageName?.trim().toLowerCase()))) {
      activities.push({ ...block, app: 'html', editorLanguage: block.workspace ? 'HTML & CSS' : languageName.trim(),
        starter: { language: 'html', code: htmlPracticeStarter(block.instructions) } });
    } else if (block.type === 'practice' && languageName?.trim().toLowerCase() === 'java') {
      const markup = blocks.slice(0, index).filter(item => item.type === 'rich_text').map(item => item.content).join('');
      const sample = new DOMParser().parseFromString(markup, 'text/html').querySelector('pre code');
      activities.push({ ...block, app: 'code', starter: { language: 'java', code: sample?.textContent || '', output: '' } });
    } else activities.push(block);
  }
  return activities;
}

export function practiceLink(block, language, page, preview, tradeId) {
  const app = block.app || block.type;
  const params = new URLSearchParams({ app, language, page, block: block.id });
  if (block.template) params.set('template', block.template);
  if (preview) params.set('preview', preview);
  else if (tradeId) params.set('trade', tradeId);
  return (['code', 'practice', 'html'].includes(app) ? '/code-runner/?' : '/compiler/?') + params;
}

async function sendPractice(assignment, work, details, onDraftSaved, checkOnly) {
  const form = new FormData();
  form.append('work', work, 'exercise');
  form.append('details', JSON.stringify({ ...details, owner: assignment.owner }));
  const query = new URLSearchParams({ language_id: assignment.languageId });
  if (checkOnly) query.set('check_only', 'true');
  if (assignment.publishedAt) query.set('published_at', assignment.publishedAt);
  const draftKey = interruptedWorkKey(assignment);
  const response = await learningRequest('pages/' + encodeURIComponent(assignment.pageId) + '/practices/' +
    encodeURIComponent(assignment.block.id) + '/submission?' + query, { method: 'PUT', body: form, assignment,
      saveInterruptedWork: async () => {
        try { await checkedWordFile(draftKey, { work, details }); }
        catch { throw new Error('Your session expired. Copy or download your work before signing in again on the home page.'); }
        onDraftSaved?.();
      } });
  if (checkOnly) return response.checks;
  await checkedWordFile(draftKey, null).catch(() => {});
  try { localStorage.setItem('gcaPracticeUpdated', crypto.randomUUID()); } catch { /* Focus also refreshes progress. */ }
}

export function checkSubjectWork(assignment, work) {
  return sendPractice(assignment, work, { lab: assignment.block.lab }, undefined, true);
}

export async function finishPractice(assignment, work, details, onDraftSaved) {
  if (assignment.preview) return;
  return sendPractice(assignment, work, details, onDraftSaved, false);
}

export function instructionList(block) {
  return practiceSteps(block.instructions || '');
}

export function runLearningProgram(assignment, source, stdin) {
  const query = new URLSearchParams({ language_id: assignment.languageId });
  if (assignment.publishedAt) query.set('published_at', assignment.publishedAt);
  return learningRequest('pages/' + encodeURIComponent(assignment.pageId) + '/practices/' +
    encodeURIComponent(assignment.block.id) + '/run?' + query, {
      method: 'POST', assignment,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source, stdin }),
    });
}

export function requestPracticeHelp(assignment, code, checks, runtimeError = '', editor = 'code', detail = '') {
  const path = assignment ? 'pages/' + encodeURIComponent(assignment.pageId) + '/practices/' +
    encodeURIComponent(assignment.block.id) + '/ai-help?' + new URLSearchParams({ language_id: assignment.languageId })
    : 'practice-help';
  return learningRequest(path, {
      method: 'POST', assignment,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ editor, detail: detail.slice(0, 800), code, runtime_error: runtimeError,
        checks: checks.map(({ task, done }) => ({ task, done: Boolean(done) })) }),
    });
}
