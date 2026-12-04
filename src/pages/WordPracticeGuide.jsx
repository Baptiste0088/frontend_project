import { useEffect, useState } from 'react';
import { wordActionLabel, wordGuideSelector } from '../lib/wordInterface';

const prompts = {
  blank_document: 'Choose New blank document to start the exercise.',
  title_bar: 'Tap the document name in the title bar.',
  quick_access: 'Open the Quick Access menu beside Undo and Redo.',
  design_tools: 'On the Layout tab, open Colors.',
  status_bar: 'Tap the highlighted area of the status bar at the bottom of Word.',
  zoom: 'Tap the + zoom button in the status bar.',
};

function guideSteps(checks, evidence, filename, grade) {
  const steps = [];
  for (const check of checks) {
    if (check.type === 'action') {
      steps.push({ target: check.action, text: prompts[check.action] || wordActionLabel(check.action),
        done: evidence.actions.includes(check.action) });
    }
    if (check.type === 'save_as') {
      const saved = evidence.savedName === check.filename;
      steps.push({ target: 'filename', text: `In Filename, type ${check.filename}`, done: saved || filename.trim() === check.filename });
      steps.push({ target: 'save_as', text: `Choose Save as to download ${check.filename}.`, done: saved });
    }
  }
  const passed = grade?.length && grade.every(row => row.correct);
  const contentChecks = checks.some(check => check.type !== 'action' && check.type !== 'save_as');
  steps.push({ target: 'check', done: !!passed, text: contentChecks
    ? 'Complete the document requirements in Practice question, then choose Check result.'
    : 'Choose Check result to mark your practice.' });
  return steps;
}

function useHighlightedControl(stage, target) {
  const [needsLayout, setNeedsLayout] = useState(false);
  useEffect(() => {
    const host = stage.current;
    const frame = host?.querySelector('iframe');
    const doc = frame?.contentDocument;
    if (!host || !target) return;
    const selector = wordGuideSelector(target);
    let current;
    let pending;
    let style;
    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    if (selector && doc) {
      style = doc.createElement('style');
      style.textContent = `
        [data-word-guide-target] { outline: 3px solid #006959 !important; outline-offset: -1px !important; box-shadow: 0 0 0 3px #ffdc75 !important; border-radius: 3px; }
        /* Let a tap on the read-only title reach its clickable title bar. */
        #title-doc-name[data-word-guide-target]:disabled { pointer-events: none; }
        #statusbar .status-group[data-word-guide-target] { min-height: 18px; }
      `;
      doc.head.append(style);
    }
    function locate(resized = false) {
      let next = selector ? doc?.querySelector(selector) : host.closest('.office-practice')?.querySelector(`[data-guide-control="${target}"]`);
      const layout = target === 'design_tools' && !next?.getClientRects().length;
      if (layout) next = doc?.querySelector(wordGuideSelector('layout'));
      setNeedsLayout(layout);
      if (current === next && !resized) return;
      current?.removeAttribute('data-word-guide-target');
      current = next;
      if (!current) return;
      current.setAttribute('data-word-guide-target', '');
      if (!selector || !frame) return;
      const rect = current.getBoundingClientRect();
      const view = host.getBoundingClientRect();
      const left = frame.getBoundingClientRect().left + rect.left;
      if (left < view.left + 4 || left + rect.width > view.right - 4) {
        host.scrollLeft += left + rect.width / 2 - (view.left + view.width / 2);
      }
    }
    function schedule() {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => locate());
    }
    locate();
    // Ribbon tabs can replace or reveal their controls after a click.
    doc?.addEventListener('click', schedule, options);
    doc?.addEventListener('keyup', schedule, options);
    const observer = new MutationObserver(schedule);
    const ribbon = doc?.querySelector('#toolbar');
    if (selector && ribbon) observer.observe(ribbon, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    const resize = new ResizeObserver(() => locate(true));
    resize.observe(host);
    return () => {
      controller.abort();
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(pending);
      current?.removeAttribute('data-word-guide-target');
      style?.remove();
    };
  }, [stage, target]);
  return target === 'design_tools' && needsLayout;
}

export default function WordPracticeGuide({ checks, evidence, filename, grade, stage, status, hasNextPage }) {
  const [visible, setVisible] = useState(true);
  const steps = guideSteps(checks, evidence, filename, grade);
  const index = steps.findIndex(step => !step.done);
  const complete = steps.at(-1).done;
  const step = complete
    ? { target: 'continue', text: hasNextPage ? 'Choose Next page to continue your lesson.' : 'Choose Finish practice to return to your lesson.' }
    : steps[index];
  const needsLayout = useHighlightedControl(stage, visible && status === 'ready' ? step.target : null);
  let text = step.text;
  if (needsLayout) text = 'Open the Layout tab to find Colors.';
  if (status === 'opening') text = 'Opening your Word document…';
  if (status === 'error') text = 'Choose Retry to reopen the editor.';
  return <section className="word-guide" aria-label="Step-by-step practice guide">
    {visible && <div className="word-guide-instruction" aria-live="polite" aria-atomic="true">
      <strong>{complete ? 'Practice complete' : `Step ${index + 1} of ${steps.length}`}</strong>
      <span>{text}</span>
    </div>}
    <button type="button" aria-expanded={visible} onClick={() => setVisible(!visible)}>{visible ? 'Hide guide' : 'Show guide'}</button>
  </section>;
}
