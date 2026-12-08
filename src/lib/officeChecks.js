import { strFromU8, unzipSync } from 'fflate';
import { matchesCell } from './excelGuide';

// Only infer a check when the entire instruction describes one observable result.
export function officeRules(type, steps) {
  return steps.map(text => {
    const line = text.trim().replace(/[.]$/, '');
    if (type === 'excel') {
      const match = /^(?:type|enter|put)\s+(.+?)\s+in\s+([A-Z]{1,3}[1-9]\d*)$/i.exec(line)
        || (() => { const m = /^in\s+([A-Z]{1,3}[1-9]\d*)[,:]?\s+(?:type|enter|put)\s+(.+)$/i.exec(line); return m && [m[0],m[2],m[1]]; })();
      if (match && !/\b(and|then|respectively|in row)\b/i.test(match[1]))
        return { cell: match[2].toUpperCase(), value: match[1].replace(/^["“](.*)["”]$/, '$1') };
    }
    if (type === 'powerpoint') {
      const m = /^(?:add|create) (?:a |a new )?slide (?:titled|named) (.+)$/i.exec(line);
      if (m && !/\b(and|then)\b/i.test(m[1])) return { title: m[1].replace(/^["“](.*)["”]$/, '$1') };
    }
    return null;
  });
}

export function gradeOfficeSteps(buffer, type, rules, expectedResult = '', excelPlan = []) {
  const files = unzipSync(new Uint8Array(buffer), { filter: f => /^(xl\/(sharedStrings|workbook|worksheets\/sheet\d+)\.xml|xl\/_rels\/workbook\.xml\.rels|ppt\/slides\/slide\d+\.xml)$/.test(f.name) });
  const xml = bytes => new DOMParser().parseFromString(strFromU8(bytes), 'application/xml');
  const nodes = (node, name) => Array.from(node.getElementsByTagNameNS('*', name));
  const text = node => nodes(node,'t').map(x => x.textContent).join('');
  const strings = files['xl/sharedStrings.xml'] ? nodes(xml(files['xl/sharedStrings.xml']), 'si').map(text) : [];
  const cells = new Map();
  const references = new Set(expectedResult.match(/\b[A-Z]{1,3}[1-9]\d*\b/g) || []);
  const examples = [];
  const sheetNames = new Map();
  if (files['xl/workbook.xml'] && files['xl/_rels/workbook.xml.rels']) {
    const relationships = new Map(nodes(xml(files['xl/_rels/workbook.xml.rels']), 'Relationship').map(rel => {
      const path = rel.getAttribute('Target') || '';
      return [rel.getAttribute('Id'), path.startsWith('/') ? path.slice(1) : 'xl/' + path];
    }));
    for (const sheet of nodes(xml(files['xl/workbook.xml']), 'sheet')) {
      sheetNames.set(relationships.get(sheet.getAttribute('r:id')), sheet.getAttribute('name'));
    }
  }
  const referenced = [];
  const calculated = [];
  let filledCells = 0;
  let formulas = 0;
  const titles = [];
  for (const [name, bytes] of Object.entries(files)) {
    if (type === 'excel' && name.includes('/worksheets/')) {
      for (const cell of nodes(xml(bytes), 'c')) {
        const address = cell.getAttribute('r');
        const v = nodes(cell,'v')[0]?.textContent;
        const formula = nodes(cell,'f')[0]?.textContent;
        const value = cell.getAttribute('t') === 's' ? strings[parseInt(v, 10)] : cell.getAttribute('t') === 'inlineStr' ? text(cell) : v;
        if (formula || value?.trim()) filledCells++;
        if (formula) formulas++;
        const group = references.has(address) ? referenced : formula ? calculated : examples;
        if ((formula || value?.trim()) && group.length < 6) {
          const sheet = sheetNames.size > 1 && sheetNames.get(name);
          group.push({ address: sheet ? sheet + '!' + address : address, value: value || '', formula });
        }
        if (!cells.has(address)) cells.set(address, []);
        cells.get(address).push({ value: value ?? '', formula: formula ? '=' + formula : '' });
      }
    } else if (type === 'powerpoint' && name.startsWith('ppt/')) {
      for (const shape of nodes(xml(bytes),'sp')) {
        if (['title','ctrTitle'].includes(nodes(shape,'ph')[0]?.getAttribute('type'))) titles.push(text(shape).trim());
      }
    }
  }
  const finalCells = new Map(excelPlan.flat().filter(c => c.cell).map(c => [c.cell, c]));
  const steps = excelPlan.length ? excelPlan.map(checks => !checks.length ? null : checks.every(c => !c.cell ||
    c.historical || finalCells.get(c.cell) !== c || cells.get(c.cell)?.some(({ value, formula }) => matchesCell(value, c.value, formula))))
    : rules.map(rule => !rule ? null : rule.cell ? cells.get(rule.cell)?.some(({ value, formula }) => matchesCell(value, rule.value, formula)) || false : titles.includes(rule.title));
  return { steps, filledCells, formulas, sample: [...referenced, ...calculated, ...examples].slice(0, 6) };
}
