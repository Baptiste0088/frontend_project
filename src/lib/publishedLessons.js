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

function compareChapterCreation(a, b) {
  if (a.created_at === b.created_at) return 0;
  if (!a.created_at) return b.created_at ? 1 : 0;
  if (!b.created_at) return -1;
  // The API returns UTC ISO timestamps, including microseconds.
  return a.created_at < b.created_at ? -1 : 1;
}

function publishedPageHeading(page) {
  const headings = (page.published_blocks || []).flatMap((block) => {
    if (block.type !== 'rich_text' || !block.content) return [];
    const documentNode = new DOMParser().parseFromString(block.content, 'text/html');
    return [...documentNode.querySelectorAll('h1, h2, h3, h4, h5, h6')]
      .map((heading) => heading.textContent.trim())
      .filter(Boolean);
  });
  return headings[0] || '';
}

export async function loadPublishedLanguage(language, signal) {
  const chapters = (await getList(`/api/languages/${encodeURIComponent(language.id)}/chapters`, 'chapters', signal)).sort(compareChapterCreation);
  const pageEntries = await Promise.all(chapters.map(async chapter => {
    const pages = await getList(`/api/chapters/${encodeURIComponent(chapter.id)}/pages`, 'pages', signal);
    return [chapter.id, pages.filter(page => page.is_published).map(page => ({ ...page, heading: publishedPageHeading(page) }))];
  }));
  return { languageId: language.id, chapters, pageEntries };
}

export function lessonUrl(languageId, pageId) {
  return '/?' + new URLSearchParams({ language: languageId, page: pageId });
}
