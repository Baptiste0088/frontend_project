import { strFromU8, unzipSync } from 'fflate';
import { describeWordCheck } from './wordAssignments';

const word = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const children = (element, tag) => Array.from(element?.children || []).filter(child => child.namespaceURI === word && child.localName === tag);
const child = (element, tag) => children(element, tag)[0];
const attr = (node, key = 'val') => node?.getAttributeNS(word, key);
const off = value => ['0', 'false', 'off'].includes(value);

function applyFormatting(format, properties, style = false) {
  const bold = child(properties, 'b');
  if (bold) {
    if (!style) format.bold = !off(attr(bold));
    else if (!off(attr(bold))) format.bold = !format.bold;
  }
  const color = attr(child(properties, 'color'));
  if (color) format.color = color === 'auto' ? '#000000' : '#' + color.toUpperCase();
  const size = attr(child(properties, 'sz'));
  if (size) format.size = Number(size) / 2;
  return format;
}

function readWordBody(buffer) {
  const main = 'word/document.xml', stylesFile = 'word/styles.xml';
  const parts = unzipSync(new Uint8Array(buffer), { filter: entry => [main, stylesFile].includes(entry.name) });
  function parse(bytes) {
    if (!bytes) return null;
    const xml = new DOMParser().parseFromString(strFromU8(bytes), 'application/xml');
    if (xml.querySelector('parsererror')) throw new Error('Invalid Word document');
    return xml;
  }
  const body = parse(parts[main])?.getElementsByTagNameNS(word, 'body')[0];
  if (!body) throw new Error('The Word document could not be read.');
  const styles = parse(parts[stylesFile])?.documentElement;
  const definitions = new Map(children(styles, 'style').map(node => [attr(node, 'styleId'), node]));
  const defaultParagraph = [...definitions.values()].find(node => attr(node, 'type') === 'paragraph' && attr(node, 'default') === '1');
  const defaults = applyFormatting({ bold: false, color: '#000000', size: null }, child(child(child(styles, 'docDefaults'), 'rPrDefault'), 'rPr'));
  function withStyle(format, id) {
    const chain = [];
    for (let node = definitions.get(id); node && !chain.includes(node); node = definitions.get(attr(child(node, 'basedOn')))) chain.push(node);
    for (const node of chain.reverse()) applyFormatting(format, child(node, 'rPr'), true);
    return format;
  }
  const paragraphs = Array.from(body.getElementsByTagNameNS(word, 'p'), paragraph => {
    const base = withStyle({ ...defaults }, attr(child(child(paragraph, 'pPr'), 'pStyle')) || attr(defaultParagraph, 'styleId'));
    let text = '';
    const runs = [];
    for (const run of paragraph.getElementsByTagNameNS(word, 'r')) {
      if (run.closest('del, moveFrom') || run.closest('p') !== paragraph) continue;
      const properties = child(run, 'rPr');
      const format = applyFormatting(withStyle({ ...base }, attr(child(properties, 'rStyle'))), properties);
      const start = text.length;
      for (const node of run.children) {
        if (node.localName === 't') text += node.textContent;
        if (['tab', 'br', 'cr'].includes(node.localName)) text += ' ';
      }
      if (text.length > start) runs.push({ start, end: text.length, ...format });
    }
    return { text, runs };
  });
  return { paragraphs, defaults };
}

function gradeText(paragraphs, check) {
  const words = check.text.trim().split(/\s+/).map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(words.join('\\s+'), 'g');
  let found = false;
  for (const { text, runs } of paragraphs) {
    for (const match of text.matchAll(pattern)) {
      found = true;
      const end = match.index + match[0].length;
      const formatted = runs.filter(run => run.end > match.index && run.start < end);
      if (formatted.every(run => (!check.bold || run.bold) && (!check.size || run.size === check.size) &&
        (!check.color || run.color === check.color.toUpperCase()))) {
        return { name: describeWordCheck(check), correct: true, feedback: 'Correct' };
      }
    }
  }
  return { name: describeWordCheck(check), correct: false, feedback: found ? 'Apply the required formatting to the entire phrase.' : 'Enter the required text, including capitalization.' };
}

export function gradeWordDocument(buffer, checks, evidence) {
  const { paragraphs } = readWordBody(buffer);
  return checks.map(check => {
    if (check.type === 'action' || check.type === 'save_as') {
      const correct = check.type === 'action' ? !!evidence?.actions.has(check.action) : evidence?.savedName === check.filename;
      return { name: describeWordCheck(check), correct, feedback: correct ? 'Complete' :
        check.type === 'action' ? 'Try this in the editor, then check again.' : 'Use Save as to download the document with the required filename.' };
    }
    return gradeText(paragraphs, check);
  });
}

export function recordedWordChecks(original, edited, evidence) {
  const baseline = readWordBody(original);
  const { paragraphs, defaults } = readWordBody(edited);
  const checks = [...evidence.actions].map(action => ({ type: 'action', action }));
  if (evidence.savedName) checks.push({ type: 'save_as', filename: evidence.savedName });
  const seen = new Set();
  for (const { text, runs } of paragraphs) {
    for (let i = 0; i < runs.length; i++) {
      const first = runs[i];
      while (i + 1 < runs.length && runs[i + 1].bold === first.bold &&
          runs[i + 1].size === first.size && runs[i + 1].color === first.color) i++;
      // OOXML can split a word into several runs with identical formatting.
      const phrase = text.slice(first.start, runs[i].end).trim();
      for (const chunk of phrase.match(/.{1,300}(?:\s+|$)|.{1,300}/gu) || []) {
        const check = { text: chunk.trim() };
        if (!check.text) continue;
        const existed = gradeText(baseline.paragraphs, check).correct;
        if (first.bold) check.bold = true;
        if (first.size && (first.size !== defaults.size || (existed &&
            !gradeText(baseline.paragraphs, { ...check, bold: false, size: first.size }).correct))) check.size = first.size;
        if (first.color && (first.color !== defaults.color || (existed &&
            !gradeText(baseline.paragraphs, { text: check.text, color: first.color }).correct))) check.color = first.color;
        const key = JSON.stringify(check);
        if (seen.has(key) || (existed && gradeText(baseline.paragraphs, check).correct)) continue;
        seen.add(key);
        checks.push(check);
        if (checks.length > 200) throw new Error('This demonstration exceeds 200 suggestions. Split it into shorter exercises.');
      }
    }
  }
  return checks;
}
