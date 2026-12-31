import { useEffect, useState } from 'react';
import { interruptedWorkKey, learningRequest } from '../lib/learning';
import { checkedWordFile } from '../lib/checkedWordFiles';
import { rememberLesson } from '../lib/learningSession';
import { getAssignments } from '../lib/wordAssignments';

// Avoid allocating a large intermediate array for a saved layered document.
function submissionBytes(encoded) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded);
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export default function PracticeEntry({ params, children }) {
  const [options, setOptions] = useState(null);
  const [selected, setSelected] = useState('');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      const enrollment = JSON.parse(localStorage.getItem('gcaEnrollment') || 'null');
      const user = JSON.parse(localStorage.getItem('gcaUser') || 'null');
      const items = await getAssignments(enrollment, params, signal);
      if (!signal.aborted) setOptions(items.map(item => ({ ...item, owner: user?.uuid || user?.id || enrollment?.user_uuid })));
    }
    load().catch(err => { if (!signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, [params, attempt]);
  if (error) return <main className="office-entry"><p role="alert">{error}</p><button onClick={() => { setError(''); setAttempt(n => n + 1); }}>Retry</button> <a href="/">My lessons</a></main>;
  if (!options) return <main className="office-entry" role="status">Loading practice…</main>;
  const assignment = options.length === 1 ? options[0] : options.find(item => item.key === selected);
  if (options.length > 1 && !assignment) return <main className="office-entry"><label>Choose a practice
    <select value={selected} onChange={e => setSelected(e.target.value)}><option value="" disabled>Select a lesson</option>
      {options.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}</select></label></main>;
  if (!assignment && params.has('block')) return <main className="office-entry"><p>This practice is unavailable for your current learning path.</p><a href="/">Back to lessons</a></main>;
  const user = JSON.parse(localStorage.getItem('gcaUser') || 'null');
  const enrollment = JSON.parse(localStorage.getItem('gcaEnrollment') || 'null');
  const owner = user?.uuid || enrollment?.user_uuid || enrollment?.id;
  const fileKey = assignment && owner ? JSON.stringify([owner, assignment.key, assignment.publishedAt, ...(assignment.preview ? ['preview'] : [])]) : null;
  if (!assignment || assignment.preview) return children(assignment, fileKey);
  return <SavedPractice key={assignment.key} assignment={assignment} fileKey={fileKey}>{children}</SavedPractice>;
}

function SavedPractice({ assignment, fileKey, children }) {
  const [saved, setSaved] = useState(undefined);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    learningRequest('pages/' + assignment.pageId + '/practices/' + encodeURIComponent(assignment.block.id) + '/submission', { signal: controller.signal, assignment })
      .then(async ({ submission }) => {
        const draft = await checkedWordFile(interruptedWorkKey(assignment)).catch(() => null);
        const draftBytes = draft && new Uint8Array(await draft.work.arrayBuffer());
        if (controller.signal.aborted) return;
        rememberLesson(assignment.owner, assignment.languageId, assignment.pageId);
        if (draft) { setSaved({ ...draft.details, bytes: draftBytes, draft: true }); return; }
        const bytes = submission && submissionBytes(submission.work);
        setSaved(submission ? { ...submission.details, bytes } : null);
      }).catch(err => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, [assignment, retry]);
  if (error) return <main className="office-entry"><p role="alert">{error}</p><button onClick={() => { setError(''); setRetry(n => n + 1); }}>Retry</button> <a href="/">My lessons</a></main>;
  if (saved === undefined) return <main className="office-entry" role="status">Opening your practice…</main>;
  return children(assignment, fileKey, saved);
}
