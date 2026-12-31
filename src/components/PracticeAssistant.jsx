import { useState } from 'react';
import { requestPracticeHelp } from '../lib/learning';
import './practice-assistant.css';

export default function PracticeAssistant({ assignment, editor, tasks, detail = '', disabled, complete, inspect }) {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (assignment?.preview) return null;

  async function ask() {
    if (busy) return;
    setError('');
    setOpen(true);
    if (!localStorage.getItem('gcaAuthToken')) {
      setError('Sign in to use AI assistance.');
      return;
    }
    const current = inspect ? inspect() : tasks;
    const readyToCheck = !complete && ['worksheet', 'git'].includes(editor) && current.every(item => item.done);
    if (readyToCheck) {
      setAnswer({ issue: 'All steps are filled in.', fix: 'Choose Check result, then submit to save your progress.' });
      return;
    }
    if (complete || (current.length && current.every(item => item.done) && !detail)) {
      setAnswer({ issue: 'All current checks passed.', fix: assignment ? 'Submit your work to save progress.' : 'Save your work.' });
      return;
    }
    setBusy(true);
    try {
      const result = await requestPracticeHelp(assignment, undefined, current, '', editor, detail);
      setAnswer(result);
    } catch (err) {
      setError(err.message || 'Unable to load practice guidance.');
    } finally {
      setBusy(false);
    }
  }

  return <>
    <button type="button" className="practice-assist" aria-expanded={open} onClick={ask} disabled={disabled || busy}>
      {busy ? 'AI checking…' : '✦ AI assistance'}
    </button>
    {open && <section className="practice-help-panel" aria-label="AI assistance">
      <header><strong>AI assistance</strong><button type="button" aria-label="Close AI assistance" onClick={() => setOpen(false)}>×</button></header>
      <div aria-live="polite">
        {busy && <p>Checking what’s missing…</p>}
        {error && <p role="alert">{error}
          {/daily.*limit/i.test(error) && <a href="/pricing" target="_blank" rel="noreferrer">Buy extra requests or upgrade ↗</a>}
          {error.startsWith('Sign in') && <a href="/" target="_blank" rel="noreferrer">Sign in ↗</a>}
        </p>}
        {answer && <>
          <section><b>{answer.usage ? 'What’s missing' : 'Progress'}</b><p>{answer.issue || answer.next_task}</p></section>
          <section><b>Next action</b><p>{answer.fix || answer.answer}</p></section>
          {answer.explanation && <p>{answer.explanation}</p>}
          {answer.example && <p><b>Example</b> {answer.example}</p>}
          {answer.usage && <small>{answer.usage.remaining} of {answer.usage.limit} daily requests left · {answer.usage.extra_remaining ?? 0} extra left</small>}
        </>}
      </div>
    </section>}
  </>;
}
