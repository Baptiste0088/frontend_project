import { getTradeLanguages, loadPublishedLanguage, lessonUrl } from './publishedLessons';
import { wordActionLabel } from './wordInterface';

export function describeWordCheck(check) {
  if (check.type === 'action') return wordActionLabel(check.action);
  if (check.type === 'save_as') return `Save as ${check.filename}`;
  return [`“${check.text}”`, check.bold && 'bold', check.size && `${check.size} pt`, check.color].filter(Boolean).join(' · ');
}

export async function getWordAssignments(tradeId, params, signal) {
  const languages = await getTradeLanguages(tradeId, signal);
  const selected = params.get('language');
  const groups = await Promise.all(languages.filter(item => !selected || item.id === selected)
    .map(async language => ({ language, ...await loadPublishedLanguage(language, signal) })));
  const options = [];
  for (const { language, pageEntries, chapters } of groups) {
    const pages = pageEntries.flatMap(([, items]) => items);
    for (const [index, page] of pages.entries()) {
      if (params.has('page') && params.get('page') !== page.id) continue;
      const chapter = chapters.find(item => item.id === page.chapter_id);
      for (const [position, block] of (page.published_blocks || []).entries()) {
        if (block.type !== 'word' || (params.has('block') && params.get('block') !== block.id)) continue;
        if (!params.has('block') && params.has('template') && params.get('template') !== block.template) continue;
        options.push({
          key: [language.id, page.id, block.id].join('/'),
          label: `${language.name} · ${chapter?.name || ''} · Page ${page.page_number} · Activity ${position + 1}`,
          block,
          publishedAt: page.published_at,
          pageUrl: lessonUrl(language.id, page.id),
          nextUrl: pages[index + 1] ? lessonUrl(language.id, pages[index + 1].id) : null,
        });
      }
    }
  }
  return options;
}
