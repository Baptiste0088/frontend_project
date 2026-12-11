import { exercisesOnPage } from './learning';

export function resumeLesson(catalog, targets, progress) {
  const lessons = catalog.languages.flatMap(language => catalog.chapters[language.id].flatMap(chapter =>
    catalog.pages[chapter.id].map(page => ({ language, page }))));
  for (const target of targets) {
    if (!target?.language) continue;
    const match = lessons.find(({ language, page }) => language.id === target.language && (!target.page || page.id === target.page));
    if (match) {
      const activity = target.block && exercisesOnPage(match.page, match.language.name).find(block => block.id === target.block);
      return { ...match, activity };
    }
    if (!target.page) {
      const language = catalog.languages.find(item => item.id === target.language);
      if (language) return { language };
    }
  }
  const done = new Set(progress?.completed_practices?.map(([page, block]) => JSON.stringify([page, block])));
  if (done.size) {
    const unfinished = lessons.find(({ language, page }) => exercisesOnPage(page, language.name)
      .some(block => !done.has(JSON.stringify([page.id, block.id]))));
    return unfinished || lessons.at(-1);
  }
  return lessons[0];
}
