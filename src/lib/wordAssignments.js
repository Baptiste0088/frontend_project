import { getTradeLanguages, loadPublishedLanguage, lessonUrl } from './publishedLessons';
import { wordActionLabel } from './wordInterface';
import { compileWordSteps } from './practiceSteps';
import { exercisesOnPage, practiceLink, practiceTrades } from './learning';

export function describeWordCheck(check) {
  if (check.type === 'action') return wordActionLabel(check.action);
  if (check.type === 'save_as') return `Save as ${check.filename}`;
  return [`“${check.text}”`, check.bold && 'bold', check.size && `${check.size} pt`, check.color].filter(Boolean).join(' · ');
}

const actionPrompts = {
  blank_document: 'Choose New blank document to start the exercise.',
  title_bar: 'Tap the document name in the title bar.',
  quick_access: 'Open the Quick Access menu beside Undo and Redo.',
  design_tools: 'On the Layout tab, open Colors.',
  status_bar: 'Tap the highlighted area of the status bar at the bottom of Word.',
  zoom: 'Tap the + zoom button in the status bar.',
};

export function wordPracticeTasks(checks, evidence, filename, grade, steps) {
  const checked = checks.map((check, index) => {
    if (check.type === 'action') {
      return [{ target: check.action, text: actionPrompts[check.action] || wordActionLabel(check.action),
        done: evidence.actions.includes(check.action) }];
    }
    if (check.type === 'save_as') {
      const saved = evidence.savedName === check.filename;
      return [
        { target: 'filename', text: `In Filename, type ${check.filename}`, done: saved || filename.trim() === check.filename },
        { target: 'save_as', text: `Choose Save as to download ${check.filename}.`, done: saved },
      ];
    }
    const result = grade?.[index];
    return [{ target: 'check', text: describeWordCheck(check), done: !!result?.correct,
      feedback: result && !result.correct ? result.feedback : '' }];
  });
  if (!steps) return checked.flat();
  return steps.map(({ text, first, end }) => {
    if (first === end) return { text, instructionOnly: true };
    const parts = checked.slice(first, end).flat();
    const pending = parts.find(part => !part.done);
    return { text, prompt: pending?.text, target: pending?.target, done: !pending, feedback: pending?.feedback };
  });
}

export async function getAssignments(enrollment, params, signal) {
  const selected = params.get('language');
  const trades = await practiceTrades(params, enrollment, signal);
  for (const tradeId of trades) {
    const languages = await getTradeLanguages(tradeId, signal);
    const matching = languages.filter(item => !selected || item.id === selected);
    if (matching.length) return assignmentsForTrade(tradeId, matching, params, signal);
  }
  return [];
}

async function assignmentsForTrade(tradeId, languages, params, signal) {
  const groups = await Promise.all(languages
    .map(async language => ({ language, ...await loadPublishedLanguage(language, signal) })));
  const options = [];
  for (const { language, pageEntries, chapters } of groups) {
    const pages = pageEntries.flatMap(([, items]) => items);
    for (const [index, page] of pages.entries()) {
      if (params.has('page') && params.get('page') !== page.id) continue;
      const chapter = chapters.find(item => item.id === page.chapter_id);
      const activities = exercisesOnPage(page, language.name);
      for (const [activityIndex, block] of activities.entries()) {
        if ((block.app || block.type) !== params.get('app') || (params.has('block') && params.get('block') !== block.id)) continue;
        if (!params.has('block') && params.has('template') && params.get('template') !== block.template) continue;
        const authored = block.type === 'word' && !block.checks?.length ? compileWordSteps(block.instructions) : null;
        const position = page.published_blocks.findIndex(item => item.id === block.id);
          const lesson = page.published_blocks[position - 1];
          let expectedResult = '';
          if (block.type === 'excel' && lesson?.type === 'rich_text') {
            const doc = new DOMParser().parseFromString(lesson.content || '', 'text/html');
            const heading = [...doc.querySelectorAll('h2,h3,h4')].find(node => /^check your work$/i.test(node.textContent.trim()));
            const answer = heading?.nextElementSibling;
            if (answer?.matches('p,ul,ol')) expectedResult = answer.textContent.trim();
          }
        const preview = params.get('preview');
        const suffix = preview ? '&preview=' + encodeURIComponent(preview) : '&trade=' + encodeURIComponent(tradeId);
        const nextPractice = activities[activityIndex + 1];
        options.push({
          key: [language.id, page.id, block.id].join('/'),
          pageId: page.id, languageId: language.id, tradeId, preview,
          label: `${language.name} · ${chapter?.name || ''} · Page ${page.page_number} · Activity ${position + 1}`,
          block: authored ? { ...block, checks: authored.checks } : block,
            steps: authored?.steps, expectedResult,
          publishedAt: page.published_at,
          pageUrl: lessonUrl(language.id, page.id) + suffix,
          nextLabel: nextPractice ? 'next practice' : 'next page',
          nextUrl: nextPractice ? practiceLink(nextPractice, language.id, page.id, preview, tradeId)
            : pages[index + 1] ? lessonUrl(language.id, pages[index + 1].id) + suffix : null,
        });
      }
    }
  }
  return options;
}
