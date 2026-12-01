// Controls in the bundled, same-origin ONLYOFFICE document editor.
const controls = {
  title_bar: ['Click the title bar by the document name', '#title-doc-name, #box-document-title .lr-separator'],
  quick_access: ['Click the Quick Access Toolbar', '#box-document-title [aria-label="Quick access toolbar"], #slot-btn-dt-quick-access'],
  home: ['Open the Home tab', '[role="tab"][data-tab="home"]'],
  insert: ['Open the Insert tab', '[role="tab"][data-tab="ins"]'],
  layout: ['Open the Layout tab', '[role="tab"][data-tab="layout"]'],
  design_tools: ['Open Layout → Colors to explore document design', '#slot-btn-colorschemas, #id-toolbar-btn-colorschemas'],
  draw: ['Open the Draw tab', '[role="tab"][data-tab="draw"]'],
  references: ['Open the References tab', '[role="tab"][data-tab="links"]'],
  view: ['Open the View tab', '[role="tab"][data-tab="view"]'],
  zoom: ['Use a zoom control in the status bar', '#label-zoom, #btn-zoom-down, #btn-zoom-up, #btn-zoom-topage, #btn-zoom-towidth'],
  status_bar: ['Click the status bar at the bottom of the editor', '#statusbar'],
};

export function wordActionLabel(action) {
  if (action === 'open_editor') return 'Open the Word editor';
  if (action === 'blank_document') return 'Choose New blank document';
  return controls[action]?.[0] || 'Editor action';
}

export function observeWordControls(doc, record, signal) {
  function identify(event) {
    if (!event.isTrusted || (event.type === 'keydown' && !['Enter', ' '].includes(event.key))) return;
    for (const [action, [, selector]] of Object.entries(controls)) {
      if (event.target.closest?.(selector)) record(action);
    }
  }
  doc.addEventListener('pointerdown', identify, { capture: true, signal });
  doc.addEventListener('click', identify, { capture: true, signal });
  doc.addEventListener('keydown', identify, { capture: true, signal });
}

export function validWordFilename(value) {
  return value.length <= 150 && [...value].every(char => char.charCodeAt(0) >= 32) && /^[^<>:"/\\|?*]+\.docx$/i.test(value) &&
    !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])\./i.test(value);
}
