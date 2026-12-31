// The progress endpoint groups current, published exercises by chapter.
// Only the active trade's catalog tells us which chapters belong to each language.
export function progressByLanguage(catalog, savedProgress) {
  const result = new Map();
  if (!catalog || !savedProgress?.chapters) return result;

  for (const language of catalog.languages) {
    const chapters = catalog.chapters[language.id] ?? [];
    const ids = new Set(chapters.map(chapter => chapter.id));
    let total = 0;
    let completed = 0;
    for (const id of ids) {
      const counts = savedProgress.chapters[id];
      if (!counts) continue;
      total += counts.total;
      completed += counts.completed;
    }
    result.set(language.id, {
      total, completed, remaining: total - completed,
      percent: total ? Math.floor(100 * completed / total) : 0,
    });
  }
  return result;
}
