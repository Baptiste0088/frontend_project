import { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PracticeEntry from '../components/PracticeEntry';
import PracticeAssistant from '../components/PracticeAssistant';
import { finishPractice, instructionList, requestPracticeHelp, runLearningProgram } from '../lib/learning';
import { evaluateCodePractice } from '../lib/codePracticeChecks';
import { compilers, runProgram } from '../lib/runProgram';
import HtmlPracticeRunner from './HtmlPracticeRunner';
import './office-practice.css';

function readRunnerPayload() {
  const runId = new URLSearchParams(window.location.search).get('run');
  if (!runId) return null;
  try {
    return JSON.parse(localStorage.getItem(`gcaCodeRun:${runId}`));
  } catch {
    return null;
  }
}

export default function CodeRunnerPage() {
  const [params] = useSearchParams();
  if (params.has('block')) return <PracticeEntry key={params.toString()} params={params}>{(assignment, _, saved) => assignment?.block.app === 'html'
    ? <HtmlPracticeRunner assignment={assignment} saved={saved} />
    : <Runner assignment={assignment} saved={saved} />}</PracticeEntry>;
  return <Runner />;
}

function Runner({ assignment, saved }) {
  const aiRequest = useRef(0);
  const [legacy] = useState(readRunnerPayload);
  const payload = assignment?.block.starter || legacy;
  const notes = assignment && !assignment.block.starter;
  const [confirmed, setConfirmed] = useState(saved?.steps || []);
  const [passed, setPassed] = useState(Boolean(saved && !saved.draft));
  const [submitting, setSubmitting] = useState(false);
  const [saveError, setSaveError] = useState('');
  const steps = useMemo(() => assignment ? instructionList(assignment.block) : [], [assignment]);
  const language = compilers[payload?.language] ? payload.language : 'clang';
  const [code, setCode] = useState(() => saved ? new TextDecoder().decode(saved.bytes) : payload?.code || '');
  const [stdin, setStdin] = useState(saved?.stdin || '');
  const [result, setResult] = useState(saved?.output || 'Run the code to see its result.');
  const [running, setRunning] = useState(false);
  const [failed, setFailed] = useState(false);
  const [askingAI, setAskingAI] = useState(false);
  const [aiAnswer, setAiAnswer] = useState(null);
  const [aiError, setAiError] = useState('');
  const checks = useMemo(
    () => notes ? [] : evaluateCodePractice(code, steps, language, { passed }),
    [code, language, notes, passed, steps],
  );
  const automaticSteps = useMemo(
    () => checks.flatMap((check, index) => check.done ? [index] : []),
    [checks],
  );
  const completedSteps = notes ? confirmed : automaticSteps;
  const allStepsDone = completedSteps.length === steps.length;
  const nextMissing = checks.find(check => !check.done);
  const canAskAI = !assignment?.preview && Boolean(nextMissing || failed || (!assignment && !passed));

  const runCode = async () => {
    setRunning(true);
    setPassed(false);
    setFailed(false);
    setResult('Running…');
    try {
      let output;
      try {
        output = await runProgram(language, code, stdin);
      } catch (error) {
        if (!assignment) throw error;
        output = await runLearningProgram(assignment, code, stdin);
      }
      const didFail = !output.success;
      const expected = payload.output?.trim();
      const mismatch = !didFail && expected && output.stdout.trim() !== expected;
      setPassed(!didFail && !mismatch);
      setFailed(didFail || Boolean(mismatch));
      setResult((mismatch ? 'Output differs from the expected result.\n' : '') + (output.diagnostics || (didFail ? 'The program finished with an error.' : 'Program finished successfully with no output.')));
    } catch (error) {
      setFailed(true);
      setResult(error.message || 'Unable to run the code.');
    } finally {
      setRunning(false);
    }
  };

  async function askAI() {
    const requestId = ++aiRequest.current;
    setAskingAI(true);
    setAiError('');
    try {
      if (!localStorage.getItem('gcaAuthToken')) throw new Error('Sign in to use AI assistance.');
      const answer = await requestPracticeHelp(assignment, code, assignment ? checks :
        [{task: 'Run the program successfully.', done: passed}], failed ? result.slice(0, 2000) : '');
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
      await finishPractice(assignment, new Blob([code]), { steps: [...completedSteps].sort((a,b) => a-b), stdin, language: notes ? undefined : language });
      window.location.assign(assignment.nextUrl || assignment.pageUrl);
    } catch (error) { setSaveError(error.message); setSubmitting(false); }
  }

  if (!payload && !notes) return <main className="grid min-h-screen place-items-center bg-slate-950 p-6 text-white"><div className="rounded-xl border border-slate-700 bg-slate-900 p-8 text-center"><h1 className="text-2xl font-bold">Code unavailable</h1><p className="mt-3 text-slate-400">Return to the lesson and open the code runner again.</p></div></main>;

  return (
    <main className="practice-runner min-h-screen bg-slate-950 p-0 text-left text-slate-100 sm:p-6">
      <div className="mx-auto max-w-7xl">
        <div className={assignment ? 'grid grid-cols-1 gap-0 sm:gap-4 md:grid-cols-[minmax(180px,260px)_minmax(0,1fr)]' : ''}>
        {assignment && <aside className="min-w-0 border-x-0 border-y border-slate-700 p-3 sm:rounded-xl sm:border sm:p-4" aria-label="Practice tasks">
          <h2 className="font-bold">Practice tasks</h2><p className="my-2 text-sm">{assignment.label}</p>
          {notes && <PracticeAssistant assignment={assignment} editor="written" disabled={submitting}
            tasks={steps.map((task, i) => ({ task, done: confirmed.includes(i) }))}
            detail={code.trim() ? '' : 'The response is blank.'} />}
          {!notes && <p className="my-3 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs leading-5 text-slate-300">Tasks update automatically as you edit and run your code.</p>}
          {notes ? <ol>{steps.map((step,i) => <li key={i} className="my-2"><label className={confirmed.includes(i) ? 'text-green-300' : ''}>
            <input type="checkbox" disabled={submitting} checked={confirmed.includes(i)} onChange={e => { const checked=e.target.checked; setConfirmed(old => checked ? [...old,i] : old.filter(n=>n!==i)); }} /> {step}
          </label></li>)}</ol> : <ol className="space-y-2">{checks.map((check, i) => <li key={i} className={`flex gap-2 rounded-lg border px-3 py-2 text-sm leading-5 ${check.done ? 'border-emerald-700/70 bg-emerald-950/60 text-emerald-200' : 'border-red-800/70 bg-red-950/40 text-red-200'}`}>
            <span className="mt-0.5 shrink-0 font-black" aria-hidden="true">{check.done ? '✓' : '✕'}</span><span className="min-w-0 flex-1">{check.task}</span>
          </li>)}</ol>}
          {payload?.output && <><h3>Expected output</h3><pre className="whitespace-pre-wrap">{payload.output}</pre></>}
          {assignment.block.answer && <details><summary>Sample answer</summary><p className="whitespace-pre-wrap">{assignment.block.answer}</p></details>}
          {!notes && <p role="status" className={`mt-3 flex gap-2 rounded-lg border px-3 py-2 text-sm font-bold ${passed ? 'border-emerald-700/70 bg-emerald-950/60 text-emerald-200' : 'border-red-800/70 bg-red-950/40 text-red-200'}`}><span aria-hidden="true">{passed ? '✓' : '✕'}</span><span>{passed ? 'Current code ran successfully' : 'Run the current code successfully before submitting.'}</span></p>}
          <button type="button" disabled={submitting || running || !code.trim() || !allStepsDone || (!notes && !passed)}
            onClick={submit} className="mt-4 rounded bg-emerald-600 px-4 py-2 font-bold text-white disabled:opacity-50">{submitting ? 'Submitting…' : assignment.preview ? 'Finish preview' : 'Submit & finish'}</button>
          {saveError && <p role="alert">{saveError}</p>}
        </aside>}
        <section className="grid min-w-0 grid-cols-1 min-h-[calc(100vh-3rem)] gap-0 sm:gap-4 lg:grid-cols-2">
          <div className="flex min-h-[520px] flex-col overflow-hidden border-x-0 border-y border-slate-700 bg-slate-900 sm:rounded-xl sm:border"><div className="border-b border-slate-700 px-4 py-3 text-sm font-bold">{notes ? 'Your response' : 'Code editor'}</div><textarea disabled={submitting || running} value={code} onChange={(event) => { setCode(event.target.value); setFailed(false); setPassed(false); }} spellCheck="false" className="min-h-0 flex-1 resize-none bg-slate-950 p-4 font-mono text-sm leading-6 text-slate-100 outline-none" aria-label={notes ? "Your response" : "Code editor"} />{!notes && <label className="border-t border-slate-700 p-4 text-xs font-bold text-slate-300">Program input (optional)<textarea value={stdin} disabled={running || submitting} onChange={(event) => { setStdin(event.target.value); setPassed(false); }} className="mt-2 h-20 w-full resize-none rounded border border-slate-700 bg-slate-950 p-3 font-mono text-sm font-normal text-white outline-none" placeholder="Input passed to the program" /></label>}</div>
          {!notes && <div className="flex min-h-[320px] flex-col overflow-hidden border-x-0 border-y border-slate-700 bg-slate-900 sm:rounded-xl sm:border">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 px-3 py-2 sm:px-4">
              <div className="flex items-center gap-2"><span className="text-sm font-bold">Result</span><span className={`h-2.5 w-2.5 rounded-full ${failed ? 'bg-red-500' : 'bg-emerald-400'}`} /><span className="hidden text-xs text-slate-400 sm:inline">{compilers[language].name}</span></div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {!assignment?.preview && <button type="button" onClick={askAI} disabled={!canAskAI || askingAI || submitting || running} className="rounded-md border border-violet-400 bg-violet-600 px-3 py-2 text-xs font-black text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40">{askingAI ? 'AI checking…' : '✦ AI assistance'}</button>}
                <button type="button" onClick={runCode} disabled={submitting || running || !code.trim()} className="rounded-md bg-[#ffd700] px-3 py-2 text-xs font-black text-[#082f55] disabled:opacity-50">{running ? 'Running…' : '▶ Run code'}</button>
              </div>
            </div>
            {aiAnswer && <section aria-live="polite" className="runner-assistance border-b border-violet-800 bg-violet-950/50 p-4 text-sm">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-violet-300">AI assistance</p>
              <div className="runner-assistance-grid mt-3 grid gap-3"><div className="rounded-lg border border-red-800 bg-red-950/60 p-3"><p className="text-xs font-black uppercase tracking-wider text-red-300">Error in your code</p><p className="mt-1 font-bold text-red-100">{aiAnswer.issue || aiAnswer.next_task || 'The current code does not meet the requirement.'}</p></div><div className="rounded-lg border border-cyan-800 bg-cyan-950/60 p-3"><p className="text-xs font-black uppercase tracking-wider text-cyan-300">How to fix</p><p className="mt-1 font-bold text-cyan-100">{aiAnswer.fix || aiAnswer.answer}</p></div>{aiAnswer.explanation && <div className="rounded-lg border border-amber-800 bg-amber-950/60 p-3"><p className="text-xs font-black uppercase tracking-wider text-amber-300">Why this happens</p><p className="mt-1 text-amber-100">{aiAnswer.explanation}</p></div>}{aiAnswer.example && <div className="rounded-lg border border-emerald-800 bg-emerald-950/60 p-3"><p className="text-xs font-black uppercase tracking-wider text-emerald-300">Small example</p><code className="mt-1 block whitespace-pre-wrap font-mono font-bold text-emerald-100">{aiAnswer.example}</code></div>}</div>
              {aiAnswer.usage && <p className="mt-3 text-xs font-bold text-violet-300">AI requests today: {aiAnswer.usage.used}/{aiAnswer.usage.limit} · {aiAnswer.usage.remaining} daily left · {aiAnswer.usage.extra_remaining ?? 0} extra left</p>}
            </section>}
            {aiError && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 border-b border-red-800 bg-red-950/60 p-4 text-sm font-bold text-red-200"><span>{aiError}</span>{/daily ai help limit reached/i.test(aiError) && <a href="/pricing" className="rounded-md bg-violet-600 px-3 py-2 text-xs font-black text-white no-underline hover:bg-violet-500">Buy extra requests or upgrade</a>}</div>}
            <pre className={`min-h-0 flex-1 overflow-auto whitespace-pre-wrap p-4 font-mono text-sm leading-6 ${failed ? 'text-red-300' : 'text-emerald-300'}`}>{result}</pre>
          </div>}
        </section></div>
      </div>
    </main>
  );
}
