import { useEffect, useState } from 'react';
import { wordGuideSelector } from '../lib/wordInterface';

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

export default function WordPracticeGuide({ tasks, stage, status, hasNextPage }) {
  const [visible, setVisible] = useState(true);
  const index = tasks.findIndex(task => !task.done);
  const complete = index === -1;
  const step = complete
    ? { target: 'continue', text: hasNextPage ? 'Choose Next page to continue your lesson.' : 'Choose Finish practice to return to your lesson.' }
    : tasks[index];
  const needsLayout = useHighlightedControl(stage, visible && status === 'ready' ? step.target : null);
  let text = step.prompt || step.text;
  if (step.target === 'check') text = 'Complete the text and formatting task, then choose Check result.';
  if (needsLayout) text = 'Open the Layout tab to find Colors.';
  if (status === 'opening') text = 'Opening your Word document…';
  if (status === 'error') text = 'Choose Retry to reopen the editor.';
  return <section className="word-guide" aria-label="Step-by-step practice guide">
    {visible && <div className="word-guide-instruction" aria-live="polite" aria-atomic="true">
      <strong>{complete ? 'Practice complete' : `Step ${index + 1} of ${tasks.length}`}</strong>
      <span>{text}</span>
    </div>}
    <button type="button" aria-expanded={visible} onClick={() => setVisible(!visible)}>{visible ? 'Hide guide' : 'Show guide'}</button>
  </section>;
}
