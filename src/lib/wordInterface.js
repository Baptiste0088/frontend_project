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

// Point to one usable control even when several controls can satisfy a check.
export function wordGuideSelector(action) {
  const targets = {
    title_bar: '#title-doc-name',
    quick_access: '#slot-btn-dt-quick-access button',
    design_tools: '#id-toolbar-btn-colorschemas button, button#id-toolbar-btn-colorschemas',
    status_bar: '#statusbar .status-group:has(> #label-action)',
    zoom: '#btn-zoom-up',
  };
  return targets[action] || controls[action]?.[1];
}

export function observeWordControls(doc, record, signal) {
  function identify(event) {
    if (!event.isTrusted || (event.type === 'keydown' && !['Enter', ' '].includes(event.key))) return;
    for (const [action, [, selector]] of Object.entries(controls)) {
      if (!event.target.closest?.(selector)) continue;
      // Moving the ribbon on pointerdown could put the next target under the
      // learner's finger before the original touch dispatches its click.
      const activated = event.type !== 'pointerdown';
      const menu = action !== 'quick_access' || !!event.target.closest('#slot-btn-dt-quick-access');
      record(action, activated && menu);
    }
  }
  doc.addEventListener('pointerdown', identify, { capture: true, signal });
  // With the guide hidden, the read-only title input can receive a pointerup
  // without a click. It still counts as tapping the title bar.
  doc.addEventListener('pointerup', event => {
    if (event.target.matches?.('#title-doc-name:disabled')) identify(event);
  }, { capture: true, signal });
  doc.addEventListener('click', identify, { capture: true, signal });
  doc.addEventListener('keydown', identify, { capture: true, signal });
}

export function validWordFilename(value) {
  return value.length <= 150 && [...value].every(char => char.charCodeAt(0) >= 32) && /^[^<>:"/\\|?*]+\.docx$/i.test(value) &&
    !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])\./i.test(value);
}
