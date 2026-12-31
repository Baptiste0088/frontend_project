import { useEffect, useMemo, useRef, useState } from 'react';
import { finishPractice, instructionList, requestPracticeHelp } from '../lib/learning';
import { evaluateHtmlPractice } from '../lib/htmlPracticeChecks';
import './office-practice.css';

function previewDocument(source) {
  const bridge = `<script>
window.addEventListener('error', function (event) {
  window.parent.postMessage({ source: 'gca-html-preview', message: event.message, line: event.lineno }, '*');
});
window.addEventListener('unhandledrejection', function (event) {
  window.parent.postMessage({ source: 'gca-html-preview', message: String(event.reason) }, '*');
});
</script>`;
  return /<\/body\s*>/i.test(source) ? source.replace(/<\/body\s*>/i, bridge + '</body>') : source + bridge;
}

function restoredSource(saved, starter) {
  if (!saved?.bytes) return starter;
  try { return new TextDecoder().decode(saved.bytes); }
  catch { return starter; }
}

export default function HtmlPracticeRunner({ assignment, saved }) {
  const iframe = useRef(null);
  const aiRequest = useRef(0);
  const instructions = assignment.block.instructions;
  const editorLanguage = assignment.block.editorLanguage || 'HTML';
  const steps = useMemo(() => instructionList({ instructions }), [instructions]);
  const [source, setSource] = useState(() => restoredSource(saved, assignment.block.starter?.code || ''));
  const [preview, setPreview] = useState('');
  const [hasRun, setHasRun] = useState(Boolean(saved && !saved.draft));
  const [runtimeError, setRuntimeError] = useState('');
  const [message, setMessage] = useState(saved && !saved.draft ? 'This practice is completed for your account. Run it again after making changes.' : 'Start with the empty editor. A short hint will appear after you begin typing.');
  const [submitting, setSubmitting] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [askingAI, setAskingAI] = useState(false);
  const [aiAnswer, setAiAnswer] = useState(null);
  const [aiError, setAiError] = useState('');
  const checks = useMemo(() => evaluateHtmlPractice(source, steps), [source, steps]);

  useEffect(() => {
    function receive(event) {
      if (event.source !== iframe.current?.contentWindow || event.data?.source !== 'gca-html-preview') return;
      const line = event.data.line ? ` on line ${event.data.line}` : '';
      setRuntimeError(`${event.data.message || 'The page reported an error'}${line}.`);
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, []);

  function runHtml() {
    setRuntimeError('');
    setPreview(previewDocument(source));
    setHasRun(true);
    setMessage('✓ Preview updated from the current HTML.');
  }

  function rejectInsertedContent(event) {
    event.preventDefault();
    setMessage('Pasting and drag/drop are disabled for this exercise. Type the HTML yourself.');
  }

  async function askAI() {
    const requestId = ++aiRequest.current;
    setAskingAI(true);
    setAiError('');
    try {
      const answer = await requestPracticeHelp(assignment, source, checks, runtimeError);
      if (requestId === aiRequest.current) setAiAnswer(answer);
    } catch (error) {
      if (requestId === aiRequest.current) setAiError(error.message || 'AI help is temporarily unavailable.');
    } finally {
      if (requestId === aiRequest.current) setAskingAI(false);
    }
  }

  async function submit() {
    setSubmitting(true);
    setSaveError('');
    try {
      await finishPractice(assignment, new Blob([source], { type: 'text/html' }), {
        steps: checks.map((check, index) => check.done ? index : null).filter(index => index !== null),
        language: editorLanguage.toLowerCase(),
        ran: true,
      });
      window.location.assign(assignment.nextUrl || assignment.pageUrl);
    } catch (error) {
      setSaveError(error.message || 'The HTML practice could not be submitted.');
      setSubmitting(false);
    }
  }

  const allStepsDone = checks.length > 0 && checks.every(check => check.done);
  const nextMissing = checks.find(check => !check.done);
  const hasStarted = source.trim().length > 0;
  const canAskAI = !assignment.preview && Boolean(nextMissing || runtimeError);

  return <main className="practice-runner min-h-screen bg-slate-950 p-0 text-left text-slate-100 sm:p-5">
    <div className="mx-auto max-w-[1600px]">
      <div className="grid grid-cols-1 gap-0 sm:gap-4 lg:grid-cols-[minmax(220px,290px)_minmax(0,1fr)]">
        <aside className="min-w-0 border-x-0 border-y border-slate-700 bg-slate-900 p-3 sm:rounded-xl sm:border sm:p-4" aria-label="Practice tasks">
          <h2 className="font-bold">Practice tasks</h2><p className="my-2 text-sm text-slate-300">{assignment.label}</p>
          <ol className="space-y-2">{checks.map((check, index) => <li key={index} className={`flex gap-2 rounded-lg border p-2 text-sm leading-5 ${check.done ? 'border-emerald-800 bg-emerald-950/70 text-green-300' : 'border-red-900 bg-red-950/50 text-red-200'}`}>
            <span className="font-black" aria-hidden="true">{check.done ? '✓' : '✕'}</span><span className="min-w-0 flex-1">{check.task}</span><span className="sr-only">{check.done ? 'Completed automatically' : 'Not completed'}</span>
          </li>)}</ol>
          <p role="status" className={`mt-4 rounded-lg border p-3 text-sm ${hasRun ? 'border-emerald-700 bg-emerald-950 text-emerald-200' : 'border-slate-700 bg-slate-950 text-slate-300'}`}>{message}</p>
          {runtimeError && <p role="alert" className="mt-3 rounded-lg border border-red-800 bg-red-950 p-3 text-sm text-red-200">{runtimeError}</p>}
          {hasStarted && nextMissing && <section data-html-hint onCopy={event => event.preventDefault()} onCut={event => event.preventDefault()} onDragStart={event => event.preventDefault()} onContextMenu={event => event.preventDefault()} className="mt-3 select-none rounded-lg border border-amber-700 bg-amber-950/70 p-3 text-sm text-amber-100" style={{ userSelect: 'none', WebkitUserSelect: 'none' }}>
            <p className="text-xs font-black uppercase tracking-wider text-amber-400">Hint for the next red task</p><p className="mt-1 font-bold">{nextMissing.task}</p><code className="mt-2 block whitespace-pre-wrap rounded bg-slate-950 p-2 text-xs text-amber-200">{nextMissing.hint}</code><p className="mt-2 text-xs text-amber-300">This incomplete pattern is for guidance only and cannot be copied into the editor.</p>
          </section>}
          <p className="mt-3 text-xs text-slate-400">Completion is saved separately for this exercise and appears as a green checkmark in the lesson.</p>
          <button type="button" disabled={submitting || !source.trim() || !hasRun || !allStepsDone} onClick={submit} className="mt-4 w-full rounded-lg bg-emerald-600 px-4 py-2.5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{submitting ? 'Submitting…' : assignment.preview ? 'Finish preview' : 'Submit & finish'}</button>
          {!hasRun && <p className="mt-2 text-xs text-slate-400">Run the current HTML before submitting.</p>}
          {!allStepsDone && <p className="mt-1 text-xs text-slate-400">Red tasks update automatically as you complete the related HTML.</p>}
          {saveError && <p role="alert" className="mt-3 text-sm text-red-300">{saveError}</p>}
        </aside>

        <section className="grid min-w-0 grid-cols-1 min-h-[calc(100vh-7rem)] gap-0 sm:gap-4 xl:grid-cols-2">
          <div className="flex min-h-[520px] flex-col overflow-hidden border-x-0 border-y border-slate-700 bg-slate-900 sm:rounded-xl sm:border">
            <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3 text-sm font-bold"><span>HTML editor</span><span className="text-xs font-normal text-slate-400">Edit index.html</span></div>
            <textarea disabled={submitting} value={source} onChange={(event) => { setRuntimeError(''); setSource(event.target.value); setHasRun(false); setMessage('Changes are ready. Run HTML to update the preview.'); }} onPaste={rejectInsertedContent} onDrop={rejectInsertedContent} onBeforeInput={(event) => { if (['insertFromPaste', 'insertFromDrop', 'insertFromYank'].includes(event.nativeEvent.inputType)) rejectInsertedContent(event); }} onKeyDown={(event) => { if (((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'v') || (event.shiftKey && event.key === 'Insert')) rejectInsertedContent(event); }} spellCheck="false" className="min-h-0 flex-1 resize-none bg-slate-950 p-4 font-mono text-sm leading-6 text-slate-100 outline-none" aria-label="HTML editor" />
          </div>
          <div className="flex min-h-[520px] flex-col overflow-hidden border-x-0 border-y border-slate-700 bg-white text-slate-900 sm:rounded-xl sm:border">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-slate-100 px-3 py-2 text-sm font-bold sm:px-4">
              <div className="flex items-center gap-2"><span>Browser preview</span><span className={`h-2.5 w-2.5 rounded-full ${runtimeError ? 'bg-red-500' : hasRun ? 'bg-emerald-500' : 'bg-slate-400'}`} /><span className="hidden text-xs font-normal text-slate-500 sm:inline">{editorLanguage} · index.html</span></div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {!assignment.preview && <button type="button" onClick={askAI} disabled={!canAskAI || askingAI || submitting} className="rounded-md border border-violet-400 bg-violet-600 px-3 py-2 text-xs font-black text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40">{askingAI ? 'AI checking…' : '✦ AI assistance'}</button>}
                <button type="button" onClick={runHtml} disabled={submitting || !source.trim()} className="rounded-md bg-[#ffd700] px-3 py-2 text-xs font-black text-[#082f55] disabled:opacity-50">▶ Run code</button>
              </div>
            </div>
            {aiAnswer && <section aria-live="polite" className="runner-assistance border-b border-violet-200 bg-violet-50 p-4 text-sm">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-violet-700">AI guide</p>
              <div className="runner-assistance-grid mt-3 grid gap-3">
                <div className="rounded-lg border border-red-200 bg-red-50 p-3"><p className="text-xs font-black uppercase tracking-wider text-red-600">Error in your code</p><p className="mt-1 font-bold text-red-900">{aiAnswer.issue || aiAnswer.next_task || 'The current code does not meet the requirement.'}</p></div>
                <div className="rounded-lg border border-cyan-200 bg-cyan-50 p-3"><p className="text-xs font-black uppercase tracking-wider text-cyan-700">How to fix</p><p className="mt-1 font-bold text-cyan-950">{aiAnswer.fix || aiAnswer.answer}</p></div>
                {aiAnswer.explanation && <div className="rounded-lg border border-amber-200 bg-amber-50 p-3"><p className="text-xs font-black uppercase tracking-wider text-amber-700">Why this happens</p><p className="mt-1 text-amber-950">{aiAnswer.explanation}</p></div>}
                {aiAnswer.example && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3"><p className="text-xs font-black uppercase tracking-wider text-emerald-700">Small example</p><code className="mt-1 block whitespace-pre-wrap font-mono font-bold text-emerald-950">{aiAnswer.example}</code></div>}
              </div>
              {aiAnswer.usage && <p className="mt-3 text-xs font-bold text-violet-700">AI requests today: {aiAnswer.usage.used}/{aiAnswer.usage.limit} · {aiAnswer.usage.remaining} daily left · {aiAnswer.usage.extra_remaining ?? 0} extra left</p>}
            </section>}
            {aiError && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 border-b border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700"><span>{aiError}</span>{/daily ai help limit reached/i.test(aiError) && <a href="/pricing" className="rounded-md bg-violet-700 px-3 py-2 text-xs font-black text-white no-underline hover:bg-violet-600">Buy extra requests or upgrade</a>}</div>}
            {preview ? <iframe ref={iframe} title="HTML practice result" sandbox="allow-scripts allow-forms allow-modals" srcDoc={preview} className="min-h-0 min-w-0 w-full flex-1 bg-white" /> : <div className="grid min-h-0 flex-1 place-items-center p-8 text-center text-slate-500"><div><p className="text-lg font-bold text-slate-700">Your result appears here</p><p className="mt-2 text-sm">Edit the HTML and choose Run HTML.</p></div></div>}
          </div>
        </section>
      </div>
    </div>
  </main>;
}
