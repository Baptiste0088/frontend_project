import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { cleanDocument } from '../lib/wordDocument';
import { getWordAssignments, wordPracticeTasks } from '../lib/wordAssignments';
import { checkedWordFile } from '../lib/checkedWordFiles';
import { observeWordControls, validWordFilename } from '../lib/wordInterface';
import { API_BASE_URL } from '../lib/api';
import WordPracticeGuide from './WordPracticeGuide';
import './office-practice.css';

const runtime = '/compiler/runtime/9.3.0.133-24e34b4f401d86dfb31def637358e2fa/vendor';
const marksExercise = { id: 'student-marks', app: 'word', kind: 'word', ext: 'docx', title: 'Student marks' };
const exercises = [
  { id: 'document', app: 'word', kind: 'word', ext: 'docx', title: 'Blank document', url: '/compiler/templates/blank.docx' },
  { id: 'workbook', app: 'excel', kind: 'cell', ext: 'xlsx', title: 'Blank spreadsheet', url: '/compiler/templates/blank.xlsx' },
  { id: 'presentation', app: 'powerpoint', kind: 'slide', ext: 'pptx', title: 'Blank presentation', url: '/compiler/templates/blank.pptx' },
  marksExercise,
  { id: 'club-notice', app: 'word', kind: 'word', ext: 'docx', title: 'Club meeting notice', url: '/word-practice-files/club-meeting-notice.docx' },
  { id: 'budget', app: 'excel', kind: 'cell', ext: 'xlsx', title: 'Project budget', url: '/compiler/templates/project-budget.xlsx' },
  { id: 'project-brief', app: 'powerpoint', kind: 'slide', ext: 'pptx', title: 'Project brief', url: '/compiler/templates/project-brief.pptx' },
];

let loadingAPI;
function loadEditor() {
  if (window.DocsAPI?.DocEditor) return Promise.resolve(window.DocsAPI);
  if (!loadingAPI) loadingAPI = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = runtime + '/web-apps/apps/api/documents/api.js';
    script.onload = () => window.DocsAPI?.DocEditor ? resolve(window.DocsAPI) : reject(new Error());
    script.onerror = () => { script.remove(); reject(new Error()); };
    document.head.append(script);
  }).catch(error => { loadingAPI = null; throw error; });
  return loadingAPI;
}

function previousDraft() {
  try { return localStorage.getItem('gca:office-compiler:word:v2'); } catch { return null; }
}

export default function OfficeCompilerPage() {
  const [params] = useSearchParams();
  const initial = exercises.find(item => item.id === params.get('template'))
    || exercises.find(item => item.app === params.get('app')) || exercises[0];
  if (params.has('record')) return <WordRecorder key={params.get('record')} id={params.get('record')} initial={initial} />;
  if (params.get('app') === 'word' && params.has('template')) {
    return <WordLessonEntry key={params.toString()} params={params} initial={initial} />;
  }
  return <OfficeWorkspace initial={initial} />;
}

function WordRecorder({ id, initial }) {
  const [finished, setFinished] = useState(false);
  const token = new URLSearchParams(window.location.hash.slice(1)).get('key');
  if (!token || !['document', 'club-notice'].includes(initial.id)) return <main className="office-entry">Open the recorder from a Word practice in your lesson editor.</main>;
  if (finished) return <main className="office-entry" role="status"><h1>Recording ready for review</h1>
    <p>Return to the lesson editor to choose the requirements you want learners to complete.</p>
    <button type="button" onClick={() => window.close()}>Close recorder</button></main>;
  return <OfficeWorkspace initial={initial} recordingId={id} recordingToken={token} onRecorded={setFinished} />;
}

function WordLessonEntry({ params, initial }) {
  const [enrollment] = useState(() => {
    try { return JSON.parse(localStorage.getItem('gcaEnrollment')); } catch { return null; }
  });
  const [options, setOptions] = useState(null);
  const [selected, setSelected] = useState('');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enrollment?.trade_id) return;
    const controller = new AbortController();
    getWordAssignments(enrollment.trade_id, params, controller.signal)
      .then(items => { if (!controller.signal.aborted) setOptions(items); })
      .catch(() => { if (!controller.signal.aborted) setError('Your published Word practice could not be loaded.'); });
    return () => controller.abort();
  }, [enrollment, params, attempt]);
  if (enrollment?.trade_id && !options && !error) return <main className="office-entry" role="status">Loading Word practice…</main>;
  if (error) return <main className="office-entry"><p>{error}</p><button onClick={() => { setError(''); setAttempt(n => n + 1); }}>Retry</button> <a href="/">My lessons</a></main>;
  const assignment = options?.length === 1 ? options[0] : options?.find(item => item.key === selected);
  if (options?.length > 1 && !assignment) return <main className="office-entry">
    <label>Choose the Word practice to check
      <select value="" onChange={e => setSelected(e.target.value)}>
        <option value="" disabled>Select a lesson</option>
        {options.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}
      </select>
    </label>
  </main>;
  const owner = enrollment?.user_uuid || enrollment?.id || enrollment?.login_username || enrollment?.student_id_number;
  const fileKey = assignment && owner ? JSON.stringify([owner, assignment.key, assignment.publishedAt]) : null;
  return <OfficeWorkspace initial={exercises.find(item => item.id === assignment?.block.template) || initial}
    assignment={assignment} fileKey={fileKey} standaloneHint={assignment ? '' : 'Open a published Word practice from your enrolled lessons to check your result.'} />;
}

function downloadBuffer(buffer, name) {
  const url = URL.createObjectURL(new Blob([buffer], { type: 'application/octet-stream' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function OfficeWorkspace({ initial, assignment, fileKey, standaloneHint, recordingId, recordingToken, onRecorded }) {
  const [practice, setPractice] = useState(initial);
  const [status, setStatus] = useState('opening');
  const [message, setMessage] = useState('');
  const [grade, setGrade] = useState(null);
  const [filename, setFilename] = useState('Untitled.docx');
  const [guideEvidence, setGuideEvidence] = useState({ actions: [], savedName: '' });
  const tasks = wordPracticeTasks(assignment?.block.checks || [], guideEvidence, filename, grade, assignment?.steps);
  const checkedTasks = tasks.filter(task => !task.instructionOnly);
  const completedCount = checkedTasks.filter(task => task.done).length;
  const practiceComplete = tasks.length > 0 && completedCount === checkedTasks.length;
  const hasGuide = assignment?.block.checks?.some(check => check.type === 'action' || check.type === 'save_as');
  const checksDocument = assignment?.block.checks?.some(check => check.type !== 'action' && check.type !== 'save_as');
  const needsFilename = recordingId || assignment?.block.checks?.some(check => check.type === 'save_as');
  const needsBlank = recordingId || assignment?.block.checks?.some(check => check.action === 'blank_document');
  const usesEditorControls = recordingId || assignment?.block.checks?.some(check => check.type === 'action' && !['open_editor', 'blank_document'].includes(check.action));
  const [recordedActions, setRecordedActions] = useState(0);
  const [questionOpen, setQuestionOpen] = useState(false);
  const [draft] = useState(previousDraft);
  const questionToggle = useRef(null);
  const stage = useRef(null);
  const fileInput = useRef(null);
  const session = useRef(null);
  const dirty = useRef(false);
  const exportAction = useRef(null);
  const saveTimer = useRef(null);
  const checkProgress = useEffectEvent(() => exportFile('progress'));

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const host = stage.current;
    const mount = document.createElement('div');
    mount.id = 'office-' + crypto.randomUUID();
    host.replaceChildren(mount);
    let editor;
    let fileUrl;
    let startingFile;
    let checkTimer;
    let revision = 0;
    let checkingRevision = 0;
    function scheduleCheck() {
      clearTimeout(checkTimer);
      checkTimer = setTimeout(() => {
        if (signal.aborted || exportAction.current) return;
        checkingRevision = revision;
        checkProgress();
      }, 1000);
    }
    function documentEdited() {
      if (signal.aborted) return;
      ++revision;
      setGrade(null);
      scheduleCheck();
    }
    const evidence = { actions: new Set(), savedName: '' };
    const record = (action, guideControl = true) => {
      if (hasGuide && !guideControl) return;
      evidence.actions.add(action);
      if (recordingId) setRecordedActions(evidence.actions.size);
      if (hasGuide) setGuideEvidence(previous => previous.actions.includes(action) ? previous
        : { ...previous, actions: [...previous.actions, action] });
    };
    const openingTimer = setTimeout(() => {
      setStatus('error');
      setMessage('The editor is taking longer to open. You can retry or choose another file.');
    }, 120000);
    const frame = () => host.querySelector('iframe')?.contentWindow;
    const listenForSave = async event => {
      if (event.origin !== location.origin || !frame() || event.source !== frame()) return;
      const data = event.data;
      if (data?.type !== 'onlyoffice-file-stream' || !(data.buffer instanceof ArrayBuffer) || !data.buffer.byteLength) return;
      clearTimeout(saveTimer.current);
      const action = exportAction.current;
      if (action === 'record') {
        try {
          const { recordedWordChecks } = await import('../lib/gradeWordDocument');
          const checks = recordedWordChecks(await startingFile.arrayBuffer(), data.buffer, evidence);
          const response = await fetch(`${API_BASE_URL}/api/word-recordings/${encodeURIComponent(recordingId)}/result`, {
            method: 'PUT', signal,
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${recordingToken}` },
            body: JSON.stringify({ checks }),
          });
          if (!response.ok) throw new Error((await response.json()).message || 'The recording could not be returned to the lesson.');
          dirty.current = false;
          if (!signal.aborted) onRecorded(true);
        } catch (error) {
          if (!signal.aborted) { setMessage(error.message || 'Unable to finish. Try again.'); setStatus('ready'); }
        }
        exportAction.current = null;
        return;
      }
      if (action === 'progress' || action === 'submit' || action === 'continue') {
        try {
          let result = [];
          if (!assignment) result = (await import('../lib/studentMarks')).gradeMarksExercise(data.buffer);
          else if (assignment.block.checks.length) {
            result = (await import('../lib/gradeWordDocument')).gradeWordDocument(data.buffer, assignment.block.checks, evidence);
          }
          if (signal.aborted) return;
          if (action !== 'progress' || checkingRevision === revision) setGrade(result);
          else scheduleCheck();
          if (assignment && action !== 'progress') setQuestionOpen(!result.every(row => row.correct));
          setMessage('');
          if (action === 'continue' && (result.length || assignment?.steps?.length) && result.every(item => item.correct)) {
            try {
              if (!fileKey) throw new Error('No learner storage key');
              await checkedWordFile(fileKey, { file: new Blob([data.buffer]), actions: [...evidence.actions], savedName: evidence.savedName });
            } catch {
              downloadBuffer(data.buffer, evidence.savedName || practice.title + '.docx');
            }
            if (signal.aborted) return;
            dirty.current = false;
            window.location.assign(assignment.nextUrl || assignment.pageUrl);
            return;
          }
        } catch {
          if (signal.aborted) return;
          setGrade(null);
          setMessage('The document could not be checked. Please try again.');
        }
        exportAction.current = null;
        setStatus('ready');
        return;
      }
      const name = action?.filename || data.fileName || practice.title + '.' + practice.ext;
      downloadBuffer(data.buffer, name);
      if (assignment || recordingId) {
        evidence.savedName = validWordFilename(name) ? name : '';
        if (hasGuide) setGuideEvidence(previous => ({ ...previous, savedName: evidence.savedName }));
        setGrade(null);
        if (checksDocument) scheduleCheck();
      }
      exportAction.current = null;
      dirty.current = false;
      setStatus('ready');
      setMessage(`Downloaded ${name}`);
    };
    const leave = event => {
      if (dirty.current) { event.preventDefault(); event.returnValue = ''; }
    };
    window.addEventListener('message', listenForSave);
    window.addEventListener('beforeunload', leave);
    async function open() {
      try {
        const api = await loadEditor();
        if (signal.aborted) return;
        const stored = !practice.startBlank && await checkedWordFile(fileKey).catch(() => null);
        if (signal.aborted) return;
        let file = practice.file || (stored instanceof Blob ? stored : stored?.file);
        if (stored?.file) {
          evidence.actions = new Set(stored.actions);
          evidence.savedName = stored.savedName || '';
        }
        setFilename(evidence.savedName || 'Untitled.docx');
        if (hasGuide) setGuideEvidence({ actions: [...evidence.actions], savedName: evidence.savedName });
        if (practice.id === marksExercise.id) {
          const { createMarksExercise } = await import('../lib/studentMarks');
          file = await createMarksExercise();
        }
        if (!file) {
          const response = await fetch(practice.url, { signal });
          if (!response.ok) throw new Error();
          file = await response.blob();
        }
        if (signal.aborted) return;
        startingFile = file;
        fileUrl = URL.createObjectURL(file);
        editor = new api.DocEditor(mount.id, {
          width: '100%', height: '100%',
          // This browser build includes local file conversion in its full editor on all screen sizes.
          type: 'desktop',
          documentType: practice.kind,
          document: { fileType: practice.ext, title: practice.file?.name || evidence.savedName || practice.title + '.' + practice.ext,
            url: fileUrl, key: mount.id, permissions: { edit: true, download: true, print: true } },
          editorConfig: { mode: 'edit', lang: 'en', user: { id: 'practice', name: 'Learner' },
            customization: { autosave: false } },
          events: {
            onAppReady() { if (!signal.aborted && frame()) frame().OO_FILE_STREAM_ONLY = true; },
            onDocumentReady() {
              if (signal.aborted) return;
              clearTimeout(openingTimer);
              if (frame()) frame().OO_FILE_STREAM_ONLY = true;
              if (recordingId || assignment?.block.checks?.some(check => check.type === 'action')) {
                record('open_editor');
                if (practice.startBlank) record('blank_document');
                observeWordControls(frame().document, record, signal);
              }
              if (checksDocument) {
                const word = frame()?.Asc?.editor || frame()?.editor;
                word?.asc_registerCallback?.('asc_onUserActionEnd', documentEdited);
                signal.addEventListener('abort', () => word?.asc_unregisterCallback?.('asc_onUserActionEnd', documentEdited), { once: true });
                scheduleCheck();
              }
              setMessage('');
              setStatus('ready');
            },
            onDocumentStateChange(event) {
              if (!signal.aborted && event.data) {
                dirty.current = true;
                if (checksDocument) documentEdited();
                else setGrade(null);
                setMessage('');
              }
            },
            onError() {
              if (signal.aborted) return;
              clearTimeout(openingTimer);
              clearTimeout(saveTimer.current);
              exportAction.current = null;
              setStatus('error');
              setMessage('ONLYOFFICE could not complete the operation. Try opening the file again.');
            },
          },
        });
        session.current = editor;
      } catch {
        if (!signal.aborted) { setStatus('error'); setMessage('The practice editor could not open this file.'); }
      }
    }
    open();
    return () => {
      controller.abort();
      clearTimeout(checkTimer);
      clearTimeout(openingTimer);
      clearTimeout(saveTimer.current);
      exportAction.current = null;
      window.removeEventListener('message', listenForSave);
      window.removeEventListener('beforeunload', leave);
      editor?.destroyEditor();
      session.current = null;
      if (fileUrl) URL.revokeObjectURL(fileUrl);
    };
  }, [practice, assignment, fileKey, recordingId, recordingToken, onRecorded, hasGuide, checksDocument]);

  function changeFile(next) {
    if (exportAction.current || (dirty.current && !confirm('Open another practice file and discard unsaved edits?'))) return;
    dirty.current = false;
    setGuideEvidence({ actions: [], savedName: '' });
    setGrade(null);
    setMessage('');
    setStatus('opening');
    setPractice({ ...next });
  }

  function openLocal(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    const type = exercises.find(item => item.ext === file.name.split('.').pop().toLowerCase());
    if (type) changeFile({ ...type, id: 'local', title: file.name, file });
    else setMessage('Choose a DOCX, XLSX or PPTX file.');
  }

  async function downloadOldDraft() {
    try {
      const { downloadPracticeDocument } = await import('../lib/exportWordDocument');
      const content = document.createElement('div');
      content.innerHTML = cleanDocument(draft);
      await downloadPracticeDocument(content, 'Academy Word draft');
    } catch { setMessage('Your previous draft could not be downloaded. Please try again.'); }
  }

  function exportFile(action) {
    if (status !== 'ready' || exportAction.current) return;
    try {
      exportAction.current = action;
      setStatus(action === 'progress' ? 'checking' : 'saving');
      const download = action === 'download' || !!action?.filename;
      if (action !== 'progress') setMessage(download ? 'Preparing download…' : action === 'record' ? 'Preparing recorded requirements…' : 'Checking your document…');
      saveTimer.current = setTimeout(() => {
        exportAction.current = null;
        setStatus('ready');
        setMessage(download ? 'The download has not finished. Your file is still open.' : 'The check timed out. Please try again.');
      }, 60000);
      session.current.downloadAs(practice.ext);
    } catch {
      clearTimeout(saveTimer.current);
      exportAction.current = null;
      setStatus('ready');
      setMessage(action === 'download' || action?.filename ? 'Download failed. Please try again.' : 'Checking failed. Please try again.');
    }
  }

  const markingResults = grade && <section className="office-grade" aria-label="Marking results" aria-live="polite" aria-atomic="true">
    <strong>{grade.every(row => row.correct) ? 'Practice complete' : 'Check result'} · {grade.filter(row => row.correct).length}/{grade.length}</strong>
    <ul>{grade.map((row, index) => <li key={index} className={row.correct ? 'correct' : 'retry'}>
      <b>{row.name}</b> · {row.feedback}
    </li>)}</ul>
  </section>;

  function closeQuestion() {
    setQuestionOpen(false);
    questionToggle.current?.focus();
  }

  return <main className="office-practice" aria-label="ONLYOFFICE practice space" onKeyDown={event => {
    if (event.key === 'Escape' && questionOpen && questionToggle.current?.offsetWidth) closeQuestion();
  }}>
    <header>
      <a href="/" className="office-academy">Global Coding Academy</a>
      {assignment && <button ref={questionToggle} type="button" className="office-question-toggle" aria-controls="practice-question"
        aria-expanded={questionOpen} onClick={() => setQuestionOpen(open => !open)}>
        {questionOpen ? 'Close tasks' : 'Tasks'}{checkedTasks.length > 0 && ` · ${completedCount}/${checkedTasks.length}`}
      </button>}
      <select aria-label="Practice file" value={practice.id} disabled={!!recordingId || !!assignment || status === 'saving'}
        onChange={event => changeFile(exercises.find(item => item.id === event.target.value))}>
        <optgroup label="New file">{exercises.slice(0, 3).map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</optgroup>
        <optgroup label="Practice templates">{exercises.slice(3).map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</optgroup>
        {practice.file && <option value="local">{practice.file.name}</option>}
      </select>
      <input type="file" accept=".docx,.xlsx,.pptx" hidden ref={fileInput} onChange={openLocal} />
      {!recordingId && !assignment && <button type="button" disabled={status === 'saving'} onClick={() => fileInput.current.click()}>Open file</button>}
      {needsBlank && <button type="button" data-guide-control="blank_document" disabled={status !== 'ready'} onClick={() => changeFile({ ...exercises[0], startBlank: true })}>New blank document</button>}
      {needsFilename ? <form className="office-save-as" onSubmit={event => {
        event.preventDefault();
        const name = filename.trim();
        if (!validWordFilename(name)) { setMessage('Enter a valid filename ending in .docx.'); return; }
        exportFile({ filename: name });
      }}>
        <label>Filename <input data-guide-control="filename" value={filename} onChange={e => setFilename(e.target.value)} maxLength={150} disabled={status !== 'ready'} /></label>
        <button data-guide-control="save_as" disabled={status !== 'ready'}>Save as</button>
      </form> : <button type="button" disabled={status !== 'ready'} onClick={() => exportFile('download')}>Download copy</button>}
      {recordingId && <button type="button" className="office-submit" disabled={status !== 'ready'} onClick={() => exportFile('record')}>Finish recording</button>}
      {!recordingId && !assignment && practice.id === 'document' && <button type="button" disabled={status === 'saving'}
        onClick={() => changeFile(marksExercise)}>Try student marks</button>}
      {practice.id === marksExercise.id && <button className="office-submit" type="button" disabled={status !== 'ready'}
        onClick={() => exportFile('submit')}>Submit for marking</button>}
      {(assignment || (standaloneHint && practice.id === initial.id)) && <>
        {(!assignment || checkedTasks.length > 0) && <button type="button" className="office-submit" data-guide-control="check" disabled={status !== 'ready' || !assignment?.block.checks?.length}
          onClick={() => exportFile('submit')}>Check result</button>}
        {assignment && <button type="button" data-guide-control="continue" disabled={status !== 'ready' || !practiceComplete}
          onClick={() => exportFile('continue')}>{assignment.nextUrl ? 'Next page →' : 'Finish practice'}</button>}
      </>}
      {!recordingId && draft && <button type="button" onClick={downloadOldDraft}>Previous Word draft</button>}
      <span role="status">{status === 'opening' ? 'Opening ONLYOFFICE…' : message}</span>
      {status === 'error' && <button type="button" onClick={() => changeFile(practice)}>Retry</button>}
    </header>
    {recordingId && <p className="office-instructions"><strong>Recording Word demonstration · {recordedActions} editor actions</strong>
      {' '}Use the ribbon, edit text, change bold, font size or color, or save a named DOCX. Finish to review the suggested requirements in your lesson.</p>}
    {standaloneHint && practice.id === initial.id && <p className="office-instructions">{standaloneHint} <a href="/">Open lessons</a></p>}
    {!assignment && markingResults}
    <div className="office-workspace" data-question-open={questionOpen}>
      {assignment && <>
        <aside id="practice-question" className="office-question" aria-labelledby="practice-question-title" tabIndex={0}>
          <h2 id="practice-question-title">Practice tasks</h2>
          <p className="office-question-lesson">{assignment.label}</p>
          {tasks.length ? <>
            {checkedTasks.length > 0 && <p className="office-task-progress" role="status">{completedCount} of {checkedTasks.length} complete</p>}
            <ol className="office-task-list" aria-label="Practice tasks">
              {tasks.map((task, index) => <li key={index} data-complete={task.done}>
                <span className="office-task-marker" aria-hidden="true">{task.done ? '✓' : index + 1}</span>
                <div>{task.instructionOnly ? <small className="office-step-note">Instruction</small> :
                  <span className="sr-only">{task.done ? 'Completed. ' : 'Pending. '}</span>}{task.text}
                  {task.feedback && <small>{task.feedback}</small>}
                </div>
              </li>)}
            </ol>
          </> : <p>This practice has no steps yet. <a href={assignment.pageUrl}>Back to lesson</a></p>}
          {assignment.block.instructions && !assignment.steps && <details className="office-task-instructions" open={!tasks.length}>
            <summary>Teacher instructions</summary><p className="office-question-text">{assignment.block.instructions}</p>
          </details>}
        </aside>
        {questionOpen && <button type="button" className="office-question-backdrop" tabIndex={-1} aria-label="Close practice question" onClick={closeQuestion} />}
      </>}
      <div className="office-editor-pane">
        <section className={`office-stage${usesEditorControls ? ' office-interface-stage' : ''}`} aria-label="Office editor" inert={status === 'saving'} ref={stage} />
        {hasGuide && <WordPracticeGuide tasks={checkedTasks} stage={stage} status={status} hasNextPage={!!assignment.nextUrl} />}
        {usesEditorControls && <div className="office-pan" role="group" aria-label="Scroll the Word editor horizontally">
          <button type="button" onClick={() => stage.current.scrollBy({ left: -stage.current.clientWidth * .8 })}>← Scroll left</button>
          <button type="button" onClick={() => stage.current.scrollBy({ left: stage.current.clientWidth * .8 })}>Scroll right →</button>
        </div>}
      </div>
    </div>
  </main>;
}
