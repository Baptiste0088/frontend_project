import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PracticeEntry from '../components/PracticeEntry';
import { finishPractice, instructionList } from '../lib/learning';
import './office-practice.css';

const compilers = {
  java: { name: 'Java', compiler: 'openjdk-jdk-21+35' },
  clang: { name: 'C', compiler: 'gcc-13.2.0-c' },
  clangpp: { name: 'C++', compiler: 'gcc-13.2.0' },
  python: { name: 'Python', compiler: 'cpython-3.12.16' },
  quickjs: { name: 'JavaScript', compiler: 'nodejs-20.17.0' },
};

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
  if (params.has('block')) return <PracticeEntry key={params.toString()} params={params}>{(assignment, _, saved) => <Runner assignment={assignment} saved={saved} />}</PracticeEntry>;
  return <Runner />;
}

function Runner({ assignment, saved }) {
  const [legacy] = useState(readRunnerPayload);
  const payload = assignment?.block.starter || legacy;
  const notes = assignment && !assignment.block.starter;
  const [confirmed, setConfirmed] = useState(saved?.steps || []);
  const [passed, setPassed] = useState(Boolean(saved));
  const [submitting, setSubmitting] = useState(false);
  const [saveError, setSaveError] = useState('');
  const steps = assignment ? instructionList(assignment.block) : [];
  const language = compilers[payload?.language] ? payload.language : 'clang';
  const [code, setCode] = useState(() => saved ? new TextDecoder().decode(saved.bytes) : payload?.code || '');
  const [stdin, setStdin] = useState(saved?.stdin || '');
  const [result, setResult] = useState(saved?.output || 'Run the code to see its result.');
  const [running, setRunning] = useState(false);
  const [failed, setFailed] = useState(false);

  const runCode = async () => {
    setRunning(true);
    setPassed(false);
    setFailed(false);
    setResult('Running…');
    try {
      const response = await fetch('https://wandbox.org/api/compile.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, compiler: compilers[language].compiler, stdin, save: false,
          ...(language === 'java' ? {
            code: 'class Wandbox { public static void main(String[] args) throws Exception { Main.main(args); } }',
            codes: [{ file: 'Main.java', code }],
          } : {}) }),
      });
      const output = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(output.message || 'The code runner is unavailable.');
      const sections = [
        output.compiler_message || output.compiler_error,
        output.program_message || [output.program_output, output.program_error].filter(Boolean).join('\n'),
      ].filter(Boolean);
      const didFail = String(output.status) !== '0' || Boolean(output.signal);
      const expected = payload.output?.trim();
      const mismatch = expected && (output.program_output || '').trim() !== expected;
      setPassed(!didFail && !mismatch);
      setFailed(didFail || Boolean(mismatch));
      setResult((mismatch ? 'Output differs from the expected result.\n' : '') + (sections.join('\n') || (didFail ? 'The program finished with an error.' : 'Program finished successfully with no output.')));
    } catch (error) {
      setFailed(true);
      setResult(error.message || 'Unable to run the code.');
    } finally {
      setRunning(false);
    }
  };

  async function submit() {
    setSubmitting(true);
    setSaveError('');
    try {
      await finishPractice(assignment, new Blob([code]), { steps: [...confirmed].sort((a,b) => a-b), stdin, language: notes ? undefined : language });
      window.location.assign(assignment.nextUrl || assignment.pageUrl);
    } catch (error) { setSaveError(error.message); setSubmitting(false); }
  }

  if (!payload && !notes) return <main className="grid min-h-screen place-items-center bg-slate-950 p-6 text-white"><div className="rounded-xl border border-slate-700 bg-slate-900 p-8 text-center"><h1 className="text-2xl font-bold">Code unavailable</h1><p className="mt-3 text-slate-400">Return to the lesson and open the code runner again.</p></div></main>;

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-left text-slate-100 sm:p-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-400">Global Coding Academy</p><h1 className="mt-1 text-2xl font-black">{notes ? 'Practice response' : 'Code runner'}</h1></div>
          {!notes && <div className="flex items-center gap-3"><span className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-bold text-slate-300">{compilers[language].name}</span><button type="button" onClick={runCode} disabled={submitting || running || !code.trim()} className="rounded-lg bg-[#ffd700] px-5 py-2.5 font-black text-[#082f55] disabled:opacity-50">{running ? 'Running…' : '▶ Run code'}</button></div>}
        </header>

        <div className={assignment ? 'grid gap-4 md:grid-cols-[minmax(180px,260px)_1fr]' : ''}>
        {assignment && <aside className="rounded-xl border border-slate-700 p-4" aria-label="Practice tasks">
          <h2 className="font-bold">Practice tasks</h2><p className="my-2 text-sm">{assignment.label}</p>
          <ol>{steps.map((step,i) => <li key={i} className="my-2"><label className={confirmed.includes(i) ? 'text-green-300' : ''}>
            <input type="checkbox" disabled={submitting} checked={confirmed.includes(i)} onChange={e => { const checked=e.target.checked; setConfirmed(old => checked ? [...old,i] : old.filter(n=>n!==i)); }} /> {step}
          </label></li>)}</ol>
          {payload?.output && <><h3>Expected output</h3><pre className="whitespace-pre-wrap">{payload.output}</pre></>}
          {assignment.block.answer && <details><summary>Sample answer</summary><p className="whitespace-pre-wrap">{assignment.block.answer}</p></details>}
          {!notes && <p role="status">{passed ? '✓ Current code passed' : 'Run the current code successfully before submitting.'}</p>}
          <button type="button" disabled={submitting || running || !code.trim() || confirmed.length !== steps.length || (!notes && !passed)}
            onClick={submit} className="mt-4 rounded bg-emerald-600 px-4 py-2 font-bold text-white disabled:opacity-50">{submitting ? 'Submitting…' : assignment.preview ? 'Finish preview' : 'Submit & finish'}</button>
          {saveError && <p role="alert">{saveError}</p>}
        </aside>}
        <section className="grid min-h-[calc(100vh-8rem)] gap-4 lg:grid-cols-2">
          <div className="flex min-h-[520px] flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900"><div className="border-b border-slate-700 px-4 py-3 text-sm font-bold">{notes ? 'Your response' : 'Code editor'}</div><textarea disabled={submitting || running} value={code} onChange={(event) => { setCode(event.target.value); setPassed(false); }} spellCheck="false" className="min-h-0 flex-1 resize-none bg-slate-950 p-4 font-mono text-sm leading-6 text-slate-100 outline-none" aria-label={notes ? "Your response" : "Code editor"} />{!notes && <label className="border-t border-slate-700 p-4 text-xs font-bold text-slate-300">Program input (optional)<textarea value={stdin} disabled={running || submitting} onChange={(event) => { setStdin(event.target.value); setPassed(false); }} className="mt-2 h-20 w-full resize-none rounded border border-slate-700 bg-slate-950 p-3 font-mono text-sm font-normal text-white outline-none" placeholder="Input passed to the program" /></label>}</div>
          {!notes && <div className="flex min-h-[320px] flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900"><div className="flex items-center justify-between border-b border-slate-700 px-4 py-3"><span className="text-sm font-bold">Result</span><span className={`h-2.5 w-2.5 rounded-full ${failed ? 'bg-red-500' : 'bg-emerald-400'}`} /></div><pre className={`min-h-0 flex-1 overflow-auto whitespace-pre-wrap p-4 font-mono text-sm leading-6 ${failed ? 'text-red-300' : 'text-emerald-300'}`}>{result}</pre></div>}
        </section></div>
      </div>
    </main>
  );
}
