import { wordGuideSelector } from './wordInterface';

const tabs = {
  home: 'Home', ins: 'Insert', layout: 'Layout', links: 'References', view: 'View', draw: 'Draw',
  formula: 'Formula', data: 'Data', design: 'Design', transit: 'Transitions', animate: 'Animation', protect: 'Protection',
};
export const tabSelector = id => '[role="tab"][data-tab="' + id + '"]';
export const editorSurface = app => app === 'excel' ? '#ws-canvas-outer' : '#id_main_view';

const byApp = {
  excel: [
    [/\b(?:formula bar)\b/i, '#ce-cell-content', '', 'Tap the formula bar to read or edit the selected cell.'],
    [/\b(?:rename|switch|add|select|move|duplicate)\b.*\bsheet|\bsheet tabs?\b/i, '#status-sheets-bar', '', 'Use the sheet tabs at the bottom. Right-click a tab for sheet commands.'],
    [/\bconditional format/i, '#slot-btn-condformat', 'home', 'Open Conditional Formatting for the selected cells.'],
    [/\b(?:number format|currency|percentage|decimal places|format .+ as a date|set .+ to text)\b/i, '[aria-label="Number format"]', 'home', 'Select the cells and choose their number format.'],
    [/\bwrap text\b/i, '#slot-btn-wrap', 'home', 'Tap Wrap Text for the selected cells.'],
    [/\b(?:sort|sorting)\b/i, '#slot-btn-custom-sort', 'data', 'Select the range, then open the sort controls.'],
    [/\bdata validation\b/i, '#slot-btn-data-validation', 'data', 'Select the cells and open Data Validation.'],
    [/\bpivot\s?table\b/i, '#slot-btn-insert-pivot', 'ins', 'Use Pivot Table with the selected data.'],
    [/\bprint area\b/i, '#slot-btn-printarea', 'layout', 'Select the range, then open Print Area.'],
    [/\b(?:page orientation|landscape|portrait)\b/i, '#slot-btn-pageorient', 'layout', 'Open Orientation on the Layout tab.'],
    [/\bremove duplicates\b/i, '#slot-btn-rem-duplicates', 'data', 'Select the records and open Remove Duplicates.'],
    [/\b(?:freeze|unfreeze)\b/i, '#slot-btn-freeze', 'view', 'Use the freeze controls on the View tab.'],
    [/\bprotect the sheet\b/i, '#slot-btn-protect-sheet', 'protect', 'Open Protect Sheet.'],
    [/\b(?:filter|filters|filtering)\b/i, tabSelector('data'), '', 'Open Data for the filter controls.'],
  ],
  powerpoint: [
    [/\b(?:add|create|make|insert) (?:a |an |the )?(?:new |second |third |title |two |three )?slides?\b/i, '#id-toolbar-btn-add-slide', 'home', 'Use Add Slide. Choose a layout if the exercise asks for one.'],
    [/\b(?:run|start|play|present)\b.*\b(?:slide ?show|show|presentation)\b/i, '#slot-status-btn-preview, #id-toolbar-btn-preview', 'home', 'Tap Slide Show to present the slides.'],
    [/\b(?:notes area|speaker notes|presenter notes)\b/i, '#id_panel_notes', '', 'Tap the notes area below the slide.'],
    [/\b(?:thumbnail|duplicate|reorder)\b|^(?:move|delete) .+slide/i, '#id_panel_thumbnails', '', 'Select the slide in the thumbnail pane. Right-click it for slide commands.'],
    [/\btransitions?\b/i, tabSelector('transit'), '', 'Open Transitions and select the effect for the slide.'],
    [/\banimat(?:e|ion|ions)\b/i, tabSelector('animate'), '', 'Select the object and open Animation.'],
    [/\b(?:theme|slide size)\b/i, tabSelector('design'), '', 'Open Design to change the presentation.'],
    [/\b(?:slide layout|two-content layout|change the layout)\b/i, '#slot-changeslide', 'home', 'Select the slide and open the Layout control.'],
    [/\b(?:audio|video) clip\b/i, '#slot-btn-insaudio, #slot-btn-insvideo', 'ins', 'Open the media controls on the Insert tab.'],
  ],
  word: [
    [/\b(?:heading styles?|built-in heading|paragraph style|heading [1-9])\b/i, '#slot-field-styles', 'home', 'Place the cursor in the paragraph and choose a style.'],
    [/\b(?:page margins?|margins?)\b/i, '#slot-btn-pagemargins', 'layout', 'Open Margins and choose the page margins.'],
    [/\b(?:orientation|landscape|portrait)\b/i, '#slot-btn-pageorient', 'layout', 'Open Orientation to choose the page direction.'],
    [/\b(?:line spacing|paragraph spacing)\b/i, '#slot-btn-linespace', 'home', 'Select the paragraph and open the spacing controls.'],
    [/\b(?:header|footer)\b/i, '[id^="tlbtn-headerfooter"]', 'ins', 'Choose Header or Footer to edit the repeating page area.'],
    [/\b(?:two|three|multiple) columns\b/i, '#slot-btn-columns', 'layout', 'Open Columns and choose the layout.'],
    [/\b(?:footnote|table of contents)\b/i, tabSelector('links'), '', 'Open References to find this command.'],
    [/\b(?:track changes|tracking)\b/i, tabSelector('review'), '', 'Open Collaboration to find the review controls.'],
  ],
};
const formatting = [
  [/\bbold\b/i, '#id-toolbar-btn-bold', 'home', 'Select the text or cells and tap Bold.'],
  [/\bitalic\b/i, '#id-toolbar-btn-italic', 'home', 'Select the text or cells and tap Italic.'],
  [/\bunderline\b/i, '#id-toolbar-btn-underline', 'home', 'Select the text or cells and tap Underline.'],
  [/\b(?:font size|\d+(?:\.\d+)?[ -]?(?:pt|point))\b/i, '#slot-field-fontsize input', 'home', 'Select the text or cells, enter the font size and press Enter.'],
  [/\b(?:font colou?r|text colou?r)\b|#[a-f\d]{6}\b/i, '#slot-btn-fontcolor', 'home', 'Select the text or cells, then use the arrow beside Font Color to choose the color.'],
  [/\b(?:bullets?|bulleted list)\b/i, '#slot-btn-markers', 'home', 'Select the paragraphs and open the Bullets control.'],
];
const insertTools = [
  [/\b(?:insert|add|create)\b[^.]*\btable\b/i, '#slot-btn-instable, #slot-btn-inserttable', 'ins', 'Choose Table and set the number of rows and columns.'],
  [/\b(?:insert|add|create)\b[^.]*\bchart\b/i, '#slot-btn-inschart, #slot-btn-insertchart', 'ins', 'Open Chart and choose a chart type.'],
  [/\b(?:insert|add)\b[^.]*\b(?:picture|image|photo)\b/i, '#slot-btn-insimage, [id^="tlbtn-insertimage"]', 'ins', 'Choose the image control to insert a picture.'],
  [/\bsmartart\b/i, '#slot-btn-inssmartart, #tlbtn-insertsmartart', 'ins', 'Open SmartArt and choose the diagram.'],
  [/\b(?:add|insert|place|draw)\b[^.]*\bshapes?\b/i, '[id^="tlbtn-insertshape"]', 'ins', 'Choose a shape and draw it in the editor.'],
  [/\bundo\b/i, '#slot-btn-dt-undo, #slot-btn-undo', '', 'Tap Undo to reverse the last edit.'],
  [/\bredo\b/i, '#slot-btn-dt-redo, #slot-btn-redo', '', 'Tap Redo to restore the edit.'],
  [/\bprint preview\b/i, '#slot-btn-dt-print, #slot-btn-print', '', 'Open Print to view the printed layout.'],
];

export function tapHints(app, task) {
  const target = task.target;
  const text = task.prompt || task.text;
  if (target && target !== 'check') {
    const selector = wordGuideSelector(target);
    return [selector ? { selector, tab: target === 'design_tools' ? 'layout' : '', hint: text }
      : { host: target, hint: text }];
  }
  const hints = [];
  const surface = { selector: editorSurface(app), hint: {
    word: 'Tap the document page to place the cursor or select text.',
    excel: 'Tap the worksheet grid to select a cell and enter or edit its contents.',
    powerpoint: 'Tap a placeholder or object on the slide to edit it.',
  }[app] };
  const explicitTab = /^(?:open|tap|select|choose|click)(?: on)? (?:the )?(.+?) tab[.!]?$/i.exec(text);
  const tab = explicitTab && Object.entries(tabs).find(([, name]) => name.toLowerCase() === explicitTab[1].toLowerCase());
  if (tab) return [{ selector: tabSelector(tab[0]), hint: text, confirmTap: true }];
  if (/\b(?:in|using) (?:the )?desktop (?:word|excel|powerpoint)\b/i.test(text))
    return [{ host: 'download', hint: 'Download your copy to do this step in the desktop editor.' }];

  if (app === 'excel') {
    const address = task.cell || /\b(?:in|into|select|to|at) ([A-Z]{1,3}[1-9]\d*(?::[A-Z]{1,3}[1-9]\d*)?)\b/i.exec(text)?.[1]
      || /\b([A-Z]{1,3}[1-9]\d*(?::[A-Z]{1,3}[1-9]\d*)?)\b/i.exec(text)?.[1];
    if (address && !/\bname box\b/i.test(text)) hints.push({ cell: address.toUpperCase(),
      hint: 'Start in ' + address.toUpperCase() + ' on the worksheet.' });
    if (/\bname box\b/i.test(text)) hints.push({ selector: '#ce-cell-name', hint: 'Tap the name box and enter the requested address.' });
  }
  if (app !== 'excel' && (target === 'check' || /^(?:type|write|enter|select|replace|change|title)\b/i.test(text))) hints.push(surface);
  for (const [pattern, selector, prerequisite, hint] of [...(byApp[app] || []), ...formatting, ...insertTools]) {
    if (pattern.test(text)) hints.push({ selector, tab: prerequisite, hint });
  }
  if (/^(?:save|download|export)\b/i.test(text)) hints.push({ host: 'download', hint: 'Use the highlighted save control to get a copy of your file.' });
  if (!hints.length) hints.push(app === 'excel' ? { cell: 'active', hint: 'Tap the highlighted worksheet cell to work on this instruction.' } : surface);
  return hints;
}

export function prerequisiteHint(tab) {
  return 'Open the ' + tabs[tab] + ' tab to find the control.';
}
