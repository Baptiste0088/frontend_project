import { API_BASE_URL } from './api';

async function getList(path, key, signal) {
  const response = await fetch(API_BASE_URL + path, { signal });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || 'Unable to load your lessons.');
  return payload[key] || [];
}

export function getTradeLanguages(tradeId, signal) {
  return getList(`/api/trades/${encodeURIComponent(tradeId)}/languages`, 'languages', signal);
}

export function getCoursePreviews(signal) {
  return getList('/api/curriculum/preview', 'languages', signal);
}

export function sidebarLessonLabel(title) {
  // Strip outline numbers only when a readable title follows.
  return title.replace(/^\s*(?:\d+(?:\.\d+)+[.)]?|\d+[.)])(?:\s*[:–—-]\s*|\s+)(?=\S)/u, '');
}

function compareChapterCreation(a, b) {
  if (a.created_at === b.created_at) return 0;
  if (!a.created_at) return b.created_at ? 1 : 0;
  if (!b.created_at) return -1;
  // The API returns UTC ISO timestamps, including microseconds.
  return a.created_at < b.created_at ? -1 : 1;
}

export const lessonHeadingSelector = 'h1, h2, h3, h4, h5, h6';

function withPublishedHeadings(page) {
  const elements = (page.published_blocks || []).flatMap((block) => {
    if (block.type !== 'rich_text' || !block.content) return [];
    const documentNode = new DOMParser().parseFromString(block.content, 'text/html');
    return [...documentNode.body.querySelectorAll(lessonHeadingSelector)];
  });
  const headings = elements
    .map((element, index) => ({ index, tag: element.localName, text: element.textContent.trim() }))
    .filter(heading => heading.text)
    .filter((heading, position) => position === 0 || heading.tag === 'h2' || heading.tag === 'h3');
  return { ...page, heading: headings[0]?.text || '', headings };
}

export async function loadPublishedLanguage(language, signal) {
  const chapters = (await getList(`/api/languages/${encodeURIComponent(language.id)}/chapters`, 'chapters', signal)).sort(compareChapterCreation);
  const pageEntries = await Promise.all(chapters.map(async chapter => {
    const pages = await getList(`/api/chapters/${encodeURIComponent(chapter.id)}/pages`, 'pages', signal);
    return [chapter.id, pages.filter(page => page.is_published).map(withPublishedHeadings)];
  }));
  return { languageId: language.id, chapters, pageEntries };
}

export function lessonUrl(languageId, pageId) {
  return '/?' + new URLSearchParams({ language: languageId, page: pageId });
}
