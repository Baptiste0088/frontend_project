import { tabSelector } from './officeGuide';

const cleanFormula = value => value.replace(/"(?:[^"]|"")*"|(?:_xlfn\.|_xlws\.)|[a-z]+/gi,
  part => part.startsWith('"') ? part : part.endsWith('.') ? '' : part.toUpperCase());

export function matchesCell(actual, expected, formula) {
  if (expected.startsWith('=')) return !!formula && cleanFormula(formula) === cleanFormula(expected);
  if (/^-?\d+(?:\.\d+)?%$/.test(expected)) return actual !== '' && Number(actual) === Number(expected.slice(0, -1)) / 100;
  return actual === expected;
}

export function cellBounds(win, address) {
  const [, column, row] = /^([A-Z]+)(\d+)$/.exec(address?.split(':')[0] || '') || [];
  if (!column) return null;
  const col = [...column].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0) - 1;
  const grid = win.document.getElementById('ws-canvas');
  const metric = win.Asc?.editor?.wb?.getWorksheet()?.getCellMetrics(col, Number(row) - 1);
  if (!grid?.width || !metric?.width || !metric.height) return null;
  const rect = grid.getBoundingClientRect();
  const scaleX = rect.width / grid.width, scaleY = rect.height / grid.height;
  return { left: rect.left + metric.left * scaleX, top: rect.top + metric.top * scaleY,
    width: metric.width * scaleX, height: metric.height * scaleY };
}

export function excelTapHint(check, filename) {
  if (check.cell) return { cell: check.cell, hint: 'Tap ' + check.cell + ', enter ' + check.value + ' and press Enter.', label: 'Tap ' + check.cell };
  if (check.select) return { cell: check.select, hint: 'Select ' + check.select + ' in the worksheet.', label: 'Select ' + check.select };
  if (check.tab) return { selector: tabSelector(check.tab), hint: 'Tap the highlighted ribbon tab.' };
  if (check.nameBox) return { selector: '#ce-cell-name', hint: 'Tap the name box, type ' + check.nameBox + ' and press Enter.' };
  if (check.sheetName) return { selector: '#status-sheets-bar .tab.active, #status-sheets-bar', hint: 'Double-click the sheet tab and rename it ' + check.sheetName + '.' };
  if (check.createSheet) return { selector: '#status-btn-addtab', hint: 'Tap + to add a worksheet, then double-click its tab and name it ' + check.createSheet + '.' };
  if (check.action === 'nameBox') return { selector: '#ce-cell-name', hint: 'Tap the name box above the worksheet.' };
  if (check.action === 'formulaBar') return { selector: '#ce-cell-content', hint: 'Tap the formula bar to edit the formula.' };
  if (check.filename) return filename.trim() === check.filename
    ? { host: 'save_as', hint: 'Tap Save as to download ' + check.filename + '.' }
    : { host: 'filename', hint: 'Enter ' + check.filename + ' in Filename.' };
  return { selector: '#ws-canvas-outer', hint: 'Open the workbook to start this exercise.' };
}

// The pinned ONLYOFFICE browser editor exposes the worksheet model and view on Asc.editor.
// Read committed cells without changing the learner's selection or exporting on each keypress.
export function observeExcel(win, plan, evidence, observed, update, signal) {
  const editor = win.Asc.editor;
  const doc = win.document;
  const seen = new Set(observed);
  const requested = new Set(plan.flat().map(c => JSON.stringify(c)));
  function record(check) {
    const key = JSON.stringify(check);
    if (requested.has(key)) evidence.actions.add(key);
  }
  let prior = '', timer;
  const laterValues = plan.map((_, i) => plan.slice(i + 1).flat());
  function refresh() {
    if (signal.aborted) return;
    const sheet = editor.wb?.getWorksheet()?.model;
    if (!sheet) return;
    const cells = new Map();
    function read(address) {
      if (!cells.has(address)) {
        const range = sheet.getRange2(address);
        const formula = range?.getFormula();
        cells.set(address, { value: String(range?.getValueWithoutFormat() ?? ''), formula: formula ? '=' + formula : '' });
      }
      return cells.get(address);
    }
    const states = plan.map((checks, i) => {
      const pending = checks.findIndex(check => {
        if (check.cell) {
          const { value, formula } = read(check.cell);
          return !(matchesCell(value, check.value, formula) || (seen.has(i) && (check.historical ||
            laterValues[i].some(later => later.cell === check.cell && matchesCell(value, later.value, formula)))));
        }
        if (check.sheetName || check.createSheet) return !Array.from({ length: editor.asc_getWorksheetsCount() },
          (_, n) => editor.asc_getWorksheetName(n)).includes(check.sheetName || check.createSheet);
        if (check.filename) return evidence.savedName !== check.filename && !(seen.has(i) && laterValues[i].some(c => c.filename === evidence.savedName));
        return !seen.has(i) && !evidence.actions.has(JSON.stringify(check));
      });
      if (checks.length && pending === -1) seen.add(i);
      return pending;
    });
    const signature = JSON.stringify(states);
    if (signature !== prior) { prior = signature; update(states); }
  }
  function remember(event) {
    if (!event.isTrusted) return;
    const tab = event.target.closest?.('[role="tab"][data-tab]');
    if (tab && (event.type === 'click' || (event.type === 'keyup' && ['Enter', ' '].includes(event.key))))
      record({ tab: tab.dataset.tab });
    if (event.target.id === 'ce-cell-content') record({ action: 'formulaBar' });
    if (event.target.id === 'ce-cell-name') record({ action: 'nameBox' });
    const nameBox = event.target.id === 'ce-cell-name' && event.key === 'Enter';
    const entered = nameBox && event.target.value.toUpperCase();
    clearTimeout(timer);
    timer = setTimeout(() => {
      const selected = (editor.asc_getActiveRangeStr?.() || '').replaceAll('$', '').toUpperCase();
      const navigation = event.type === 'keyup' && /^(Arrow(Up|Down|Left|Right)|Tab|Enter)$/.test(event.key) && event.target.id === 'area_id';
      if (selected && (nameBox || event.target.closest?.('#ws-canvas-outer') || navigation))
        record({ select: selected });
      if (entered && entered === selected) record({ nameBox: selected });
      refresh();
    }, 0);
  }
  for (const type of ['click', 'keyup', 'keydown', 'pointerup', 'paste']) doc.addEventListener(type, remember, { capture: true, signal });
  refresh();
  const poll = setInterval(() => { if (!doc.hidden) refresh(); }, 300);
  signal.addEventListener('abort', () => { clearInterval(poll); clearTimeout(timer); }, { once: true });
}
