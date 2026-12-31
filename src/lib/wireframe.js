export const heights = { heading: 48, text: 64, image: 112, button: 44 };

export function wireframeState(rows, elements) {
  const available = rows.map(row => row.kind);
  const placed = elements.map(kind => {
    const index = available.indexOf(kind);
    if (index < 0) return false;
    available.splice(index, 1);
    return true;
  });
  const missing = elements.find((_, i) => !placed[i]);
  const labels = new Set();
  const sorted = [...rows].sort((a, b) => a.y - b.y);
  let issue = missing ? 'Choose + ' + missing + ' to add the next element.' : '';
  for (const [index, row] of sorted.entries()) {
    if (issue) break;
    const prev = sorted[index - 1];
    if (prev && prev.y + heights[prev.kind] > row.y) {
      issue = 'The ' + prev.kind + ' and ' + row.kind + ' overlap. Drag them apart or adjust Y.';
    } else if (row.kind === 'button') {
      const label = row.label.trim().toLowerCase();
      if (label.length < 2) issue = 'Select the button and enter a Label of at least two characters, such as Next.';
      else if (labels.has(label)) issue = 'Two buttons have the same label. Select one and change its Label.';
      labels.add(label);
    }
  }
  return { checks: [...placed, !issue], issue };
}
