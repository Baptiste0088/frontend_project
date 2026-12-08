import { useEffect, useEffectEvent, useState } from 'react';
import { editorSurface, prerequisiteHint, tabSelector, tapHints } from '../lib/officeGuide';
import { cellBounds } from '../lib/excelGuide';

function visible(root, selector) {
  if (!root || !selector) return null;
  return Array.from(root.querySelectorAll(selector)).find(node => {
    const rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && (!node.checkVisibility || node.checkVisibility({ visibilityProperty: true }));
  });
}

function useHighlightedControl(stage, app, control, onTap) {
  const [locationHint, setLocationHint] = useState('');
  const tapped = useEffectEvent(onTap);
  const { selector, host: hostControl, tab, confirmTap, cell, label } = control || {};
  useEffect(() => {
    const host = stage.current;
    const frame = host?.querySelector('iframe');
    const doc = frame?.contentDocument;
    if (!host || (!selector && !hostControl && !cell)) return;
    let current;
    let pending;
    let style;
    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    let pointer, ring;
    if ((cell || selector) && doc) {
      style = doc.createElement('style');
      style.textContent = [
        '[data-office-guide-target] { outline: 3px solid #006959 !important; outline-offset: -3px !important; box-shadow: inset 0 0 0 5px #ffdc75 !important; }',
        '#title-doc-name[data-office-guide-target]:disabled { pointer-events: none; }',
        '#statusbar .status-group[data-office-guide-target] { min-height: 18px; }',
      ].join('\n');
      doc.head.append(style);
      if (app === 'excel') {
        pointer = doc.createElement('div');
        pointer.setAttribute('aria-hidden', 'true');
        pointer.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483646;background:#07584d;color:white;padding:3px 8px;border-radius:4px;font:bold 12px/18px Tahoma,sans-serif;white-space:nowrap;';
        doc.body.append(pointer);
        if (cell) {
          ring = doc.createElement('div');
          ring.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483645;box-sizing:border-box;border:3px solid #087963;box-shadow:0 0 0 2px #ffdf7d;';
          doc.body.append(ring);
        }
      }
    }
    function locate(resized = false) {
      const portal = host.closest('.office-practice');
      const address = cell === 'active' ? doc?.defaultView?.Asc?.editor?.asc_getActiveRangeStr?.() : cell;
      const box = address && doc && cellBounds(doc.defaultView, address);
      if (ring) {
        ring.hidden = !box;
        if (box) Object.assign(ring.style, { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' });
      }
      let next = cell ? (box ? ring : visible(doc, '#ce-cell-name')) : selector ? visible(doc, selector)
        : visible(portal, '[data-guide-control="' + hostControl + '"]');
      if (!next && hostControl === 'download') next = visible(portal, '[data-guide-control="save_as"]');
      let hint = cell && !box && address ? 'Use the highlighted name box to jump to ' + address + '.' : '';
      if (!next && tab) {
        const button = visible(doc, tabSelector(tab));
        if (button && !button.classList.contains('active') && button.getAttribute('aria-selected') !== 'true') {
          next = button;
          hint = prerequisiteHint(tab);
        }
      }
      if (!next && doc) {
        next = visible(doc, editorSurface(app));
        hint = 'Use the editor area for this step.';
      }
      setLocationHint(hint);
      if (pointer) {
        pointer.hidden = !next;
        if (next) {
          const r = next.getBoundingClientRect();
          pointer.textContent = box ? (label || 'Tap ' + address) : 'Tap here';
          pointer.style.left = Math.max(2, Math.min(r.left, doc.documentElement.clientWidth - pointer.offsetWidth - 2)) + 'px';
          pointer.style.top = (r.top > 32 ? r.top - 27 : r.bottom + 4) + 'px';
        }
      }
      if (current === next && !resized) return;
      current?.removeAttribute('data-office-guide-target');
      current = next;
      if (!current) return;
      current.setAttribute('data-office-guide-target', '');
      if (current.ownerDocument !== doc || !frame) return;
      const rect = current.getBoundingClientRect();
      const view = host.getBoundingClientRect();
      const left = frame.getBoundingClientRect().left + rect.left;
      if (rect.width > view.width) {
        // A canvas spans most of the editor. Keep its beginning visible on phones.
        if (left > view.right - 40 || left + rect.width < view.left + 40) host.scrollLeft += left - view.left;
      } else if (left < view.left + 4 || left + rect.width > view.right - 4) {
        host.scrollLeft += left + rect.width / 2 - (view.left + view.width / 2);
      }
    }
    function schedule() {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => locate());
    }
    function click(event) {
      if (confirmTap && event.isTrusted && event.target.closest?.(selector) === current) tapped();
      schedule();
    }
    locate();
    doc?.addEventListener('click', click, options);
    doc?.addEventListener('keyup', schedule, options);
    const observer = new MutationObserver(schedule);
    const ribbon = doc?.querySelector('#toolbar');
    if (selector && ribbon) observer.observe(ribbon, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    const resize = new ResizeObserver(() => locate(true));
    resize.observe(host);
    const tracker = cell ? setInterval(locate, 220) : null;
    return () => {
      controller.abort();
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(pending);
      current?.removeAttribute('data-office-guide-target');
      style?.remove();
      clearInterval(tracker);
      pointer?.remove();
      ring?.remove();
    };
  }, [stage, app, selector, tab, hostControl, confirmTap, cell, label]);
  return control ? locationHint : '';
}

export default function OfficePracticeGuide({ app, tasks, stage, status, onConfirm, onCheck, finishLabel, needsFileCheck }) {
  const [shown, setShown] = useState(true);
  const [cursor, setCursor] = useState({ key: '', position: 0 });
  const [readInstructions, setReadInstructions] = useState([]);
  const index = tasks.findIndex((task, i) => !task.done && !(app === 'excel' && task.instructionOnly && readInstructions.includes(i)));
  const task = tasks[index];
  const hints = task ? task.hint ? [task.hint] : tapHints(app, task) : [needsFileCheck
    ? { host: 'check', hint: 'Choose Check result to verify your workbook.' }
    : { host: finishLabel ? 'continue' : 'check', hint: finishLabel ? 'Choose ' + finishLabel + ' to continue.' : 'You completed the student marks exercise.' }];
  const key = JSON.stringify([index, task?.text, task?.target, task?.prompt]);
  const position = cursor.key === key ? Math.min(cursor.position, hints.length - 1) : 0;
  const active = status === 'ready' || status === 'checking';
  const hint = hints[position];
  const location = useHighlightedControl(stage, app, shown && active ? hint : null, () => { if (task?.manual) onConfirm(index); });
  const instruction = task?.text;
  const tip = location || hint.hint;
  return <section className="office-guide" aria-label="Step-by-step practice guide">
    {shown && <>
      <div className="office-guide-instruction" aria-live="polite" aria-atomic="true">
        <strong>{task ? 'Step ' + (index + 1) + ' of ' + tasks.length : needsFileCheck ? 'Check your work' : finishLabel ? 'Ready to submit' : 'Practice complete'}</strong>
        {instruction && <span>{instruction}</span>}
        <small>{status === 'error' ? 'Choose Retry to reopen the editor.' : status === 'opening' ? 'Opening the editor…' : tip !== instruction ? tip : ''}</small>
      </div>
      <div className="office-guide-actions">
        {app === 'excel' && task?.instructionOnly && <button type="button" disabled={!active} onClick={() => setReadInstructions(old => [...old, index])}>Next instruction</button>}
        {hints.length > 1 && <button type="button" disabled={!active} onClick={() => setCursor({ key, position: (position + 1) % hints.length })}>
          {position + 1 === hints.length ? 'First hint' : 'Next hint'} ({position + 1}/{hints.length})</button>}
        {task?.manual && <button type="button" disabled={!active} onClick={() => onConfirm(index)}>{task.instructionOnly ? 'Reviewed' : 'Mark step done'}</button>}
        {onCheck && ((!task && needsFileCheck) || (app !== 'excel' && task && !task.manual && (!task.target || task.target === 'check'))) &&
          <button type="button" disabled={status !== 'ready'} onClick={onCheck}>Check result</button>}
      </div>
    </>}
    <button className="office-guide-toggle" type="button" aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? 'Hide guide' : 'Show guide'}</button>
  </section>;
}
