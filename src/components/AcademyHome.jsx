import { useEffect, useRef, useState } from 'react';
import mark from '../assets/academy-mark.webp';
import PracticeIllustration from './PracticeIllustration';
import './AcademyHome.css';

const icons = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  open: 'M6 18 18 6M6 6h12v12',
  down: 'm6 9 6 6 6-6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M19 5 5 19',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5m-3-13-4 16',
  check: 'm4 12 5 5L20 6',
  chart: 'M4 20V10m8 10V4m8 16v-6',
};

function Icon({ name, size = 18 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d={icons[name]} />
  </svg>;
}

function categoryOf(course) {
  if (course.category === 'office') return 'Microsoft Office';
  if (/sql|database|machine learning|data science/i.test(course.name)) return 'Data & AI';
  if (/html|css|javascript|typescript|react|vue|node|web development|php|backend/i.test(course.name)) return 'Web development';
  if (/ui\s*\/|graphic|design/i.test(course.name)) return 'Design';
  if (/network|server|devops|version control|quality assurance|project requirement/i.test(course.name)) return 'IT & tools';
  return 'Programming';
}

function tone(course) {
  if (course.category === 'office') return { W: 'blue', X: 'green', P: 'orange' }[course.badge];
  if (/html|java$|git/i.test(course.name)) return 'orange';
  if (/vue|node|database|excel/i.test(course.name)) return 'green';
  if (/javascript|python/i.test(course.name)) return 'gold';
  if (/react|css|sql/i.test(course.name)) return 'cyan';
  return 'purple';
}

function SubjectMark({ course }) {
  if (/^react(\.js)?$/i.test(course.name)) return (
    <svg className="ah-symbol" viewBox="0 0 56 52" aria-hidden="true">
      {[0, 60, 120].map(angle => <ellipse key={angle} transform={`rotate(${angle} 28 26)`} cx="28" cy="26"
        rx="26" ry="10" fill="none" stroke="var(--ink)" strokeWidth="2.3"/>)}
      <circle cx="28" cy="26" r="4.8" fill="var(--ink)" />
    </svg>
  );
  if (/mobile application/i.test(course.name)) return (
    <svg className="ah-symbol" viewBox="0 0 56 52" aria-hidden="true">
      <rect x="11" y="1" width="32" height="50" rx="7" fill="var(--ink)" />
      <path d="M23 6h8m-8 39h8M21 20l-5 5 5 5m12-10 5 5-5 5m-4-14-4 18" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
  if (course.category === 'office') return (
    <svg className="ah-symbol" viewBox="0 0 56 52" aria-hidden="true">
      {course.badge === 'P' ? <>
        <circle cx="33" cy="26" r="22" fill="var(--ink)" />
        <path d="M11 26A22 22 0 0 1 33 4v22Z" fill="var(--light)" />
        <path d="M33 4a22 22 0 0 1 22 22H33Z" fill="var(--bright)" />
      </> : <>
        <rect x="14" y="3" width="39" height="46" rx="4" fill="var(--ink)" />
        <path d="M14 7q0-4 4-4h31q4 0 4 4v9H14" fill="var(--light)" />
        <path d="M14 16h39v11H14z" fill="var(--bright)" />
        <path d="M14 38h39v7q0 4-4 4H18q-4 0-4-4" fill="#091831" opacity=".22" />
        {course.badge === 'X' && <path d="M34 3h15q4 0 4 4v38q0 4-4 4H34Z" fill="#003e29" opacity=".3" />}
      </>}
      <rect x="4" y="13" width="33" height="33" rx="4" fill="#081928" opacity=".18" />
      <rect x="1" y="10" width="33" height="33" rx="4" fill="var(--ink)" />
      <text x="17.5" y="34" fontSize="21" fontFamily="Arial" fontWeight="bold" textAnchor="middle" fill="white">{course.badge}</text>
    </svg>
  );
  if (/^(html|css)$/i.test(course.name)) return (
    <svg className="ah-symbol" viewBox="0 0 52 52" aria-hidden="true">
      <path d="M4 2h44l-4 43-18 5-18-5Z" fill="var(--ink)" />
      <path d="M26 6h17l-3 36-14 4Z" fill="var(--bright)" />
      <path d={course.name.toLowerCase() === 'html' ? 'M38 13H14l1 12h21l-1 11-9 3-9-3-.5-5' : 'M14 13h24l-2 23-10 3-9-3-.5-5M17 24h20'} fill="none" stroke="white" strokeWidth="5" />
    </svg>
  );
  return <span aria-hidden="true" className="ah-monogram">{course.badge}</span>;
}

function Overlay({ children, label, onClose, drawer = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className={drawer ? 'ah-drawer' : 'ah-preview'} aria-label={label}
    onCancel={onClose} onClick={event => { if (event.target === ref.current) onClose(); }}>
    <div>
      <button type="button" className="ah-close" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
      {children}
    </div>
  </dialog>;
}

const steps = [
  ['book', 'Choose a course', 'Preview the chapters, then enroll with your level and trade to access your lessons.'],
  ['code', 'Practice in your browser', 'Write code, format a document, or build a spreadsheet alongside guided instructions.'],
  ['chart', 'Check your work', 'Review feedback on each exercise and track your progress in every course.'],
];
const categories = ['Microsoft Office', 'Programming', 'Web development', 'Data & AI', 'Design', 'IT & tools'];
const currentYear = new Date().getFullYear();

export default function AcademyHome({ courses, error, onRetry, learners, onAccess }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All courses');
  const [limit, setLimit] = useState(8);
  const [drawer, setDrawer] = useState(false);
  const [selected, setSelected] = useState(null);
  const groups = categories.filter(category => courses.some(item => categoryOf(item) === category));
  const filters = ['All courses', ...groups];
  function changeFilter(group) {
    setFilter(group);
    setLimit(8);
  }
  const matches = courses.filter(course =>
    (filter === 'All courses' || categoryOf(course) === filter) &&
    course.name.toLowerCase().includes(query.toLowerCase().trim()));
  const openAccess = mode => {
    setSelected(null);
    setDrawer(false);
    onAccess(mode);
  };

  return <div className="ah" id="home">
    <header className="ah-header">
      <div className="ah-width">
        <a className="ah-brand" href="#home"><img src={mark} alt="" />Global Coding Academy</a>
        <nav aria-label="Main">
          <a href="#home">Home</a>
          <button onClick={() => setDrawer(true)} aria-haspopup="dialog">Courses <Icon name="down" size={15}/></button>
          <a href="#how-it-works">How it works</a>
          <a href="/pricing">AI pricing</a>
        </nav>
        <button className="ah-login" onClick={() => openAccess('login')}>Log in <Icon name="arrow" size={17}/></button>
        <button className="ah-menu" aria-label="Open course menu" onClick={() => setDrawer(true)}><Icon name="menu" size={22}/></button>
      </div>
    </header>
    <main>
      <section className="ah-hero">
        <div className="ah-width">
          <div className="ah-intro">
            <h1>Build digital skills.<br/><span>Learn by <span className="ah-underline">doing.<svg viewBox="0 0 165 16" preserveAspectRatio="none" aria-hidden="true">
              <path fill="#ffbf17" d="M2 11Q63-6 154 6Q163 8 164 13Q86 5 6 16Q-2 17 2 11Z"/>
            </svg></span></span></h1>
            <p>Learn Microsoft Office, programming, and web development with guided lessons and practical projects in your browser.</p>
            <div className="ah-actions">
              <button className="ah-primary" onClick={() => openAccess('enroll')}>Start learning <Icon name="arrow" /></button>
              <a href="#courses" className="ah-secondary"><Icon name="grid" size={17} /> Explore courses</a>
            </div>
          </div>
          <PracticeIllustration />
        </div>
      </section>
      <section id="courses" className="ah-width ah-catalog" aria-label="Course catalog">
        <div className="ah-catalog-head">
          <h2>Explore courses <span aria-live="polite">{matches.length}</span></h2>
          <div className="ah-controls">
            <label className="ah-search"><Icon name="search" size={20} />
              <input type="search" placeholder="Search courses…" aria-label="Search courses" value={query}
                onChange={event => { setQuery(event.target.value); setLimit(8); }} />
            </label>
            <select aria-label="Course category" value={filter} onChange={event => changeFilter(event.target.value)}>
              {filters.map(group => <option key={group}>{group}</option>)}
            </select>
          </div>
        </div>
        <div className="ah-filters" role="group" aria-label="Filter courses">
          {filters.map(group => <button key={group} aria-pressed={filter === group}
            onClick={() => changeFilter(group)}>{group}</button>)}
        </div>
        <div className="ah-grid">
          {matches.slice(0, limit).map(course => <button key={course.id} data-tone={tone(course)}
            className="ah-course" onClick={() => setSelected(course)} aria-haspopup="dialog">
            <SubjectMark course={course} />
            <span className="ah-go"><Icon name="open" size={17}/></span>
            <strong>{course.name}</strong>
            <span className="ah-count"><Icon name="book" size={16}/>{course.chapter_count} {course.chapter_count === 1 ? 'chapter' : 'chapters'}</span>
          </button>)}
        </div>
        {matches.length > limit && <button className="ah-secondary ah-more" onClick={() => setLimit(matches.length)}>
          Show all {matches.length} courses <Icon name="down" size={16} />
        </button>}
        {!matches.length && <div className="ah-empty">
          <p role="status">{error || (courses.length ? 'No courses match your search.' : 'No courses have been published yet.')}</p>
          <button onClick={courses.length ? () => { setQuery(''); setFilter('All courses'); } : onRetry}>
            {courses.length ? 'Clear filters' : 'Retry'}
          </button>
        </div>}
      </section>
      <section id="how-it-works" className="ah-how">
        <div className="ah-width"><h2>How it works</h2>
          <ol>{steps.map(([icon, title, description]) => <li key={icon}>
            <Icon name={icon} size={26}/><h3>{title}</h3><p>{description}</p>
          </li>)}</ol>
        </div>
      </section>
      {learners.length > 0 && <section className="ah-width ah-learners">
        <h2>Top learners this week</h2>
        <div>{learners.map((person, index) => <figure key={index}>
          <img loading="lazy" src={person.profile_image} alt="" /><figcaption>{person.last_name}</figcaption>
        </figure>)}</div>
      </section>}
    </main>
    <footer className="ah-width"><span>© {currentYear} Global Coding Academy</span><a href="#home">Back to top ↑</a></footer>
    {drawer && <Overlay drawer label="Course menu" onClose={() => setDrawer(false)}>
      <h2>Courses</h2>
      <nav aria-label="Quick links">
        <a href="#courses" onClick={() => setDrawer(false)}>Explore courses</a>
        <a href="#how-it-works" onClick={() => setDrawer(false)}>How it works</a>
        <a href="/pricing">AI pricing</a>
      </nav>
      {groups.map(group => <section key={group}><h3>{group}</h3>
        {courses.filter(item => categoryOf(item) === group).map(course =>
          <button key={course.id} data-tone={tone(course)} onClick={() => { setDrawer(false); setSelected(course); }}>
            <SubjectMark course={course} />{course.name}
          </button>)}
      </section>)}
    </Overlay>}
    {selected && <Overlay label={selected.name} onClose={() => setSelected(null)}>
      <div data-tone={tone(selected)}><SubjectMark course={selected} /></div>
      <h2>{selected.name}</h2>
      <p>{selected.chapter_count} {selected.chapter_count === 1 ? 'chapter' : 'chapters'} · {categoryOf(selected)}</p>
      <h3>What you’ll learn</h3>
      <ul>{selected.topics.map((topic, i) => <li key={i}><Icon name="check" />{topic}</li>)}</ul>
      {selected.practice && <div className="ah-project"><h3>Practice project</h3><p>{selected.practice}</p></div>}
      <p>Course access depends on your level and trade.</p>
      <div className="ah-actions">
        <button className="ah-primary" onClick={() => openAccess('enroll')}>Enroll now <Icon name="arrow" /></button>
        <button className="ah-secondary" onClick={() => openAccess('login')}>Log in</button>
      </div>
    </Overlay>}
  </div>;
}
