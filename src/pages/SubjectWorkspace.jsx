import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { checkSubjectWork, finishPractice, instructionList } from '../lib/learning';
import { heights, wireframeState } from '../lib/wireframe';
import PracticeAssistant from '../components/PracticeAssistant';
import './subject-workspace.css';

const photopea = 'https://www.photopea.com';
const photopeaUrl = photopea + '/#' + encodeURIComponent(JSON.stringify({ files: [] }));
const editorNames = { photopea: 'Graphic Design', worksheet: 'Practice worksheet', git: 'Git terminal', wireframe: 'Wireframe studio' };
const limit = 24 * 1024 * 1024;

function readRows(saved, editor, steps) {
  if (saved?.bytes && !saved.legacyCredit && editor !== 'photopea') {
    try {
      const rows = JSON.parse(new TextDecoder().decode(saved.bytes));
      if (Array.isArray(rows)) return rows;
    } catch { /* An older code submission cannot populate this editor. */ }
  }
  return editor === 'worksheet' ? steps.map(() => '') : [];
}

function Photopea({ file, change, capture, busy, report }) {
  const frame = useRef(null);
  const pending = useRef(null);
  const [ready, setReady] = useState(false);
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setWaiting(true), 20000);
    function receive(event) {
      if (event.origin !== photopea || event.source !== frame.current?.contentWindow) return;
      if (event.data === 'done') {
        setReady(true);
        return;
      }
      if (!(event.data instanceof ArrayBuffer) || !pending.current) return;
      const { resolve, reject, timeout } = pending.current;
      pending.current = null;
      clearTimeout(timeout);
      if (event.data.byteLength > limit) reject(new Error('This PSD is over 24 MB. Reduce the image size and try again.'));
      else resolve(new Blob([event.data], { type: 'image/vnd.adobe.photoshop' }));
    }
    window.addEventListener('message', receive);
    return () => {
      clearTimeout(timer);
      clearTimeout(pending.current?.timeout);
      window.removeEventListener('message', receive);
    };
  }, []);
  useImperativeHandle(capture, () => () => new Promise((resolve, reject) => {
      if (!ready) return reject(new Error('Photopea is still loading. You can also check a PSD from your device.'));
      const timeout = setTimeout(() => {
        pending.current = null;
        reject(new Error('No document received. Open or create a document in Photopea, or upload your saved PSD.'));
      }, 20000);
      pending.current = { resolve, reject, timeout };
      frame.current.contentWindow.postMessage('app.activeDocument.saveToOE("psd");', photopea);
    }), [ready]);
  async function upload(event) {
    const input = event.target;
    const selected = input.files?.[0];
    input.value = '';
    if (!selected) return;
    try {
      if (selected.size > limit || await selected.slice(0, 4).text() !== '8BPS') throw new Error('Choose a Photoshop PSD file up to 24 MB.');
      // Snapshot the selected bytes so checks and submission use the same PSD,
      // even if Photoshop later overwrites the original file on disk.
      change(new File([await selected.arrayBuffer()], selected.name, { type: 'image/vnd.adobe.photoshop' }));
    } catch (err) { report(err.message); }
  }
  async function openCopy() {
    try {
      const bytes = await file.arrayBuffer();
      frame.current.contentWindow.postMessage(bytes, photopea, [bytes]);
      report('Opened a copy in Photopea. Check the editor again after making changes.');
    } catch { report('Unable to open that copy. Try uploading the PSD again.'); }
  }
  return <div className="studio-photo">
    <div className="studio-tools">
      <label className="studio-file">Upload PSD<input type="file" accept=".psd,image/vnd.adobe.photoshop" onChange={upload} disabled={busy} /></label>
      {file && <>
        <span>{file.name || 'Snapshot.psd'} · {(file.size/1024/1024).toFixed(2)} MB</span>
        <button disabled={!ready || busy} onClick={openCopy}>Open copy in Photopea</button>
        <button onClick={() => {
          const link = document.createElement('a');
          link.href = URL.createObjectURL(file); link.download = 'Practice.psd'; link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        }}>Download PSD</button>
      </>}
      {!ready && <span role="status">{waiting ? 'Editor unavailable? Upload a Photoshop file to continue.' : 'Loading Photopea…'}</span>}
    </div>
    <iframe title="Photopea image editor" ref={frame} src={photopeaUrl} allow="fullscreen" referrerPolicy="no-referrer" />
  </div>;
}

function GitTerminal({ rows, change, steps, replies, busy }) {
  const [command, setCommand] = useState('');
  const [error, setError] = useState('');
  const message = rows.find(line => line.startsWith('git commit'))?.slice(15,-1);
  function run(event) {
    event.preventDefault();
    const line = command.trim().replace(/\s+/g, ' ');
    const expected = steps[rows.length];
    const correct = expected?.startsWith('git commit ')
      ? /^git commit -m (["']).{5,120}\1$/.test(line) : line === expected;
    if (!correct) { setError('Review step ' + (rows.length+1) + ' and try again. Check spelling, flags and spaces.'); return; }
    change([...rows, line]);
    setError(''); setCommand('');
  }
  return <div className="studio-terminal">
    <div className="studio-tools"><strong>club / training repository</strong>
      <button type="button" disabled={busy} onClick={() => { change([]); setCommand(''); setError(''); }}>Reset lab</button></div>
    <p>Simulation · Commands affect only this exercise. No files or remote repositories are changed.</p>
    {rows.map((line,i) => <div key={i}><b>$ {line}</b><pre>{replies[i].replace('{message}', () => message)}</pre></div>)}
    {rows.length < steps.length ? <form onSubmit={run}>
      <span>$</span><input aria-label="Git command" autoComplete="off" autoCapitalize="off" spellCheck="false" value={command}
        disabled={busy} onChange={event => setCommand(event.target.value)} /><button disabled={busy || !command.trim()}>Run</button>
    </form> : <p>All commands completed. Check your result.</p>}
    {error && <p role="alert">{error}</p>}
  </div>;
}

function Wireframe({ rows, change, busy }) {
  const [selected, select] = useState(0);
  const item = rows[selected];
  const drag = useRef(null);
  const update = (i, values) => change(rows.map((r,n) => i === n ? { ...r, ...values } : r));
  const clamp = (x,max) => Math.round(Math.max(0,Math.min(x,max)));
  return <div className="studio-design">
    <div className="studio-tools">
      {Object.keys(heights).map(kind => <button key={kind} disabled={busy || rows.length>=8} onClick={() => {
        const bottom = rows.reduce((y,r) => Math.max(y,r.y+heights[r.kind]), 4);
        select(rows.length);
        const label = {heading:'Lesson title', image:'Image', text:'Lesson text', button:''}[kind];
        change([...rows,{kind,x:32,y:clamp(bottom+12,480-heights[kind]),label}]);
      }}>+ {kind}</button>)}
    </div>
    <div className="studio-frame" aria-label="Phone layout">
      {rows.map((r,i) => <button key={i} className={'studio-box studio-'+r.kind} aria-pressed={i===selected}
        style={{left:r.x, top:r.y, height:heights[r.kind]}} disabled={busy}
        onClick={() => select(i)}
        onPointerDown={e=>{ select(i); e.currentTarget.setPointerCapture(e.pointerId); drag.current={x:e.clientX-r.x,y:e.clientY-r.y}; }}
        onPointerMove={e=>{ if (drag.current && e.currentTarget.hasPointerCapture(e.pointerId)) update(i,{
          x:clamp(e.clientX-drag.current.x,64), y:clamp(e.clientY-drag.current.y,480-heights[r.kind]),
        }); }}
        onLostPointerCapture={()=>{ drag.current=null; }}
      >{r.label || (r.kind==='button' ? 'Add a label' : r.kind)}</button>)}
    </div>
    {item && <fieldset disabled={busy} className="studio-tools">
      {item.kind!=='image' && <label>Label <input value={item.label} placeholder={item.kind==='button'?'e.g. Next':item.kind} maxLength={60} onChange={e=>update(selected,{label:e.target.value})} /></label>}
      <label>X <input type="number" min="0" max="64" value={item.x} onChange={e=>update(selected,{x:clamp(+e.target.value,64)})} /></label>
      <label>Y <input type="number" min="0" max={480-heights[item.kind]} value={item.y} onChange={e=>update(selected,{y:clamp(+e.target.value,480-heights[item.kind])})} /></label>
      <button onClick={()=>{change(rows.filter((_,i)=>i!==selected));select(0);}}>Remove</button>
    </fieldset>}
    <p>Add elements, select one to edit its label, and drag it into position.</p>
  </div>;
}

export default function SubjectWorkspace({ assignment, saved }) {
  const { block } = assignment;
  const { editor, brief, replies } = block.workspace;
  const steps = instructionList(block);
  const photo = editor === 'photopea';
  const [rows,setRows] = useState(()=>readRows(saved,editor,steps));
  const [file,setFile] = useState(()=>photo && saved?.bytes && !saved.legacyCredit ? new Blob([saved.bytes]) : null);
  const [checks,setChecks] = useState(null);
  const [message,setMessage] = useState(saved?.draft ? 'Your unsent attempt was restored.' :
    saved ? 'Completed. You can practise again.' : '');
  const [busy,setBusy] = useState(false);
  const capture=useRef(null);
  const verified=useRef(null);
  const layout = editor === 'wireframe' ? wireframeState(rows, block.workspace.elements) : null;
  const results = checks ?? layout?.checks;
  const passed=results?.length===steps.length && results.every(Boolean);
  function change(value) {
    if (photo) setFile(value); else setRows(value);
    verified.current=null; setChecks(null); setMessage('');
  }
  async function check(fromEditor) {
    setBusy(true); setMessage('Checking your work…'); setChecks(null); verified.current=null;
    try {
      const work = photo ? (fromEditor ? await capture.current() : file) : new Blob([JSON.stringify(rows)]);
      if (photo) setFile(work);
      const results = await checkSubjectWork(assignment, work);
      if (!Array.isArray(results) || results.length!==steps.length) throw new Error('Reopen the exercise to get its latest checks.');
      setChecks(results);
      if (results.every(Boolean)) {
        verified.current=work;
        setMessage(photo ? 'Snapshot verified. Submit this PSD or check again after editing.' : 'All checks passed. Submit to save your progress.');
      } else setMessage(layout?.issue || 'Review the steps marked × and check again.');
    } catch (e) { setMessage(e.message); }
    finally { setBusy(false); }
  }
  async function submit() {
    if (!passed || busy) return;
    const work = layout ? new Blob([JSON.stringify(rows)]) : verified.current;
    if (!work) return;
    setBusy(true);
    try {
      await finishPractice(assignment, work, { lab:block.lab });
      window.location.assign(assignment.nextUrl || assignment.pageUrl);
    } catch (e) { setMessage(e.message); setBusy(false); }
  }
  const fieldDone = (s,i) => {
    const value=s.trim().replace(/\s+/g,' ');
    return value.length>=15 && new Set(value.toLowerCase().split(' ')).size>=3 &&
      !rows.slice(0,i).some(x=>x.trim().replace(/\s+/g,' ').toLowerCase()===value.toLowerCase());
  };
  const tasks = steps.map((task,i) => ({
    task,
    done: results?.[i] ?? (editor === 'git' ? i < rows.length : editor === 'worksheet' && fieldDone(rows[i] || '', i)),
  }));
  const guidance = layout?.issue || (photo && !checks ? 'No current PSD check. Check Photopea or upload a PSD and choose Check PSD file.' :
    editor === 'worksheet' ? 'Each response needs at least 15 characters and three distinct words. Avoid duplicate answers.' : '');
  const layoutStatus = layout && (layout.issue || 'Layout checks passed. Submit to save your progress.');
  return <main className="subject-studio">
    <header><a href={assignment.pageUrl}>‹ Lesson</a><strong>{editorNames[editor]}</strong>
      {!assignment.preview && <>
        <PracticeAssistant assignment={assignment} editor={editor} tasks={tasks} detail={guidance}
          disabled={busy} complete={passed} />
        {photo && file && <button disabled={busy} onClick={()=>check(false)}>Check PSD file</button>}
        <button disabled={busy} onClick={()=>check(photo)}>{photo?'Check Photopea':'Check result'}</button>
        <button className="studio-submit" disabled={busy || !passed} onClick={submit}>{assignment.nextUrl?'Submit & continue':'Submit & finish'}</button>
      </>}
    </header>
    <div role="status" className="studio-status">{assignment.preview?'Admin preview · No progress is saved.':message || layoutStatus}</div>
    <div className="studio-layout">
      <aside>
        <h1>{assignment.label}</h1>
        {brief && <p>{brief}</p>}
        {photo && <p>Use File → New or Open in Photopea. Work in RGB, 8 bits per channel. Keep the image under 16 megapixels and 8192 px per side. For a Photoshop upload, save a PSD with Maximize Compatibility.</p>}
        {editor==='worksheet' && <p>Write a distinct response of at least 15 characters and three different words for each prompt.</p>}
        <h2>{photo?'File checks':'Tasks'}</h2>
        <ol>{tasks.map(({task,done},i)=>{
          return <li key={i} className={done?'passed':results?'missed':''}><b>{done?'✓':results?'×':i+1}</b><span>{task}</span></li>;
        })}</ol>
        {photo && <small>Check Photopea captures the active document. Open copy sends the chosen PSD to the embedded editor. Check PSD file checks the file directly. File checks do not grade creative quality.</small>}
      </aside>
      <section className="studio-main">
        {photo && <Photopea file={file} change={change} capture={capture} busy={busy} report={setMessage} />}
        {editor==='git' && <GitTerminal rows={rows} change={change} steps={steps} replies={replies} busy={busy} />}
        {editor==='wireframe' && <Wireframe rows={rows} change={change} busy={busy} />}
        {editor==='worksheet' && <div className="studio-sheet">
          <h2>{assignment.label.split(' · ')[1]}</h2>
          {steps.map((step,i)=><label key={i}>{i+1}. {step}
            <textarea rows={5} maxLength={3000} disabled={busy} value={rows[i]||''} onChange={e=>change(steps.map((_,j)=>i===j?e.target.value:rows[j]||''))}/>
          </label>)}
          <small>Completion checks the response format. Review the substance with your teacher.</small>
        </div>}
      </section>
    </div>
  </main>;
}
