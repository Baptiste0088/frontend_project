import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { requestPracticeHelp } from '../lib/learning';
import './practice-assistant.css';

export default function PracticeAssistant({ assignment, editor, tasks, detail = '', disabled, complete, inspect }) {
  const dialog = useRef(null);
  const [answer, setAnswer] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (assignment?.preview) return null;

  async function ask() {
    if (busy) return;
    setError('');
    setAnswer(null);
    dialog.current.showModal();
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
    <button type="button" className="practice-assist" onClick={ask} disabled={disabled || busy}>
      {busy ? 'AI checking…' : '✦ AI assistance'}
    </button>
    {createPortal(<dialog className="practice-help-dialog" ref={dialog} aria-label="AI assistance">
      <header><strong>AI assistance</strong><button type="button" aria-label="Close AI assistance" onClick={() => dialog.current.close()}>×</button></header>
      <div aria-live="polite">
        {busy && <p>Checking what’s missing…</p>}
        {error && <p role="alert">{error}
          {/daily.*limit/i.test(error) && <a href="/pricing" target="_blank" rel="noreferrer">Upgrade plan ↗</a>}
          {error.startsWith('Sign in') && <a href="/" target="_blank" rel="noreferrer">Sign in ↗</a>}
        </p>}
        {answer && <>
          <section><b>{answer.usage ? 'What’s missing' : 'Progress'}</b><p>{answer.issue || answer.next_task}</p></section>
          <section><b>Next action</b><p>{answer.fix || answer.answer}</p></section>
          {answer.explanation && <p>{answer.explanation}</p>}
          {answer.example && <p><b>Example</b> {answer.example}</p>}
          {answer.usage && <small>{answer.usage.remaining} of {answer.usage.limit} AI requests left today</small>}
        </>}
      </div>
    </dialog>, document.body)}
  </>;
}
