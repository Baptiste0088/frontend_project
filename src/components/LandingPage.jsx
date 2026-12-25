import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.jpeg';
import EnrollmentGate from './EnrollmentGate';
import { API_BASE_URL } from '../lib/api';
import { getTradeLanguages, lessonHeadingSelector, loadPublishedLanguage } from '../lib/publishedLessons';
import { exercisesOnPage, practiceLink, previewKey } from '../lib/learning';
import { CurriculumFilters } from './LearningScope';
import { useAdminPreview, usePracticeProgress } from '../lib/learningScope';
import { practiceSteps } from '../lib/practiceSteps';
import { clearLearningSession, forgetPendingLesson, goToLearningLogin, lastLesson, learnerId, pendingLesson, rememberLesson } from '../lib/learningSession';
import { resumeLesson } from '../lib/lessonResume';

const prepareProfileImage = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onerror = () => reject(new Error('The selected image could not be read.'));
  reader.onload = () => {
    const image = new Image();
    image.onerror = () => reject(new Error('Choose a valid image file.'));
    image.onload = () => {
      const maxSize = 512;
      const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.86));
    };
    image.src = reader.result;
  };
  reader.readAsDataURL(file);
});

const profileImageUrl = (value) => value?.startsWith('/') ? `${API_BASE_URL}${value}` : value;

function UserAvatar({ src, alt, className }) {
  if (src) return <img src={src} alt={alt} className={className} />;
  return <span className={`${className} grid place-items-center bg-slate-100 text-slate-500`} role="img" aria-label={alt}>
    <svg width="62%" height="62%" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="4" fill="currentColor" />
      <path d="M4.5 20c.6-4.1 3.1-6.2 7.5-6.2s6.9 2.1 7.5 6.2" fill="currentColor" />
    </svg>
  </span>;
}

const levels = [
  { id: 1, name: 'Foundations', brief: 'Personal welcome card: practise headings, paragraphs, colors, and one button.', result: 'A centered card displays your greeting and introduction. Clicking the button shows a success message beneath it.', concepts: ['HTML structure', 'CSS colors', 'Click events'], steps: ['Edit the welcome text in HTML.', 'Change the card colors in CSS.', 'Run the code and click the button.'] },
  { id: 2, name: 'Core Skills', brief: 'Counter app: practise variables, buttons, events, and updating the page.', result: 'The score starts at 0. Add increases it, Subtract decreases it, and Reset always returns the score to 0.', concepts: ['Variables', 'Functions', 'DOM updates'], steps: ['Study the score element and buttons.', 'Change how much each click adds.', 'Run and test Add, Subtract, and Reset.'] },
  { id: 3, name: 'Web Builder', brief: 'Quiz app: practise layouts, choices, conditions, and feedback.', result: 'The page presents one question with three choices. A correct choice shows green feedback; a wrong choice asks the learner to try again.', concepts: ['Data attributes', 'Conditions', 'User feedback'], steps: ['Change the question and choices.', 'Mark one answer as correct.', 'Run and test every answer.'] },
  { id: 4, name: 'Application Skills', brief: 'Task manager: practise forms, arrays, dynamic lists, and delete actions.', result: 'Learners can add tasks, see each task in the list, delete any task, and watch the task total update immediately.', concepts: ['Forms', 'Dynamic elements', 'Event handling'], steps: ['Add a task with the form.', 'Study how JavaScript creates a list item.', 'Delete tasks and watch the count update.'] },
  { id: 5, name: 'Advanced Practice', brief: 'Expense dashboard: practise structured data, calculations, and reusable rendering.', result: 'The dashboard starts with RWF 8,000, accepts new expenses, removes existing ones, and recalculates the total after every change.', concepts: ['Objects and arrays', 'Reduce calculations', 'Reusable rendering'], steps: ['Review the starter expense data.', 'Add and remove expenses.', 'Change the render function or dashboard design.'] },
];

const rtqfCurriculum = {
  3: {
    focus: 'Foundation and Front-End Web Development',
    languages: [
      { name: 'HTML', trades: ['SWD', 'MMP'], module: 'Website Development · SWDWD301' },
      { name: 'CSS', trades: ['SWD', 'MMP'], module: 'Website Development and UI/UX styling · SWDWD301' },
      { name: 'JavaScript', trades: ['SWD', 'MMP'], module: 'JavaScript Fundamentals and Vue.js · SWDJF301' },
    ],
  },
  4: {
    focus: 'Backend Systems, Databases, OOP and Embedded Systems',
    languages: [
      { name: 'JavaScript', trades: ['SWD'], module: 'Backend Application Development with Node.js · SWDBD401' },
      { name: 'PHP', trades: ['SWD', 'NIT'], module: 'PHP, Laravel MVC and IoT web applications · NITIW401' },
      { name: 'SQL', trades: ['SWD', 'NIT'], module: 'MySQL Database Management · NITDB401' },
      { name: 'C', trades: ['CSA', 'NIT'], module: 'C Programming and Embedded Firmware · GENCP401' },
      { name: 'C++', trades: ['CSA', 'NIT'], module: 'C++ Fundamentals and Microcontroller Implementation' },
    ],
  },
  5: {
    focus: 'Advanced Frameworks, Mobile, AI, Kernel and Blockchain',
    languages: [
      { name: 'JavaScript', trades: ['SWD'], module: 'React and Next.js Frontend Development · SWDFA501' },
      { name: 'SQL', trades: ['SWD'], module: 'Advanced Database Administration and Backend Integration' },
      { name: 'Dart', trades: ['SWD'], module: 'Flutter Mobile Application Development · SWDMA501' },
      { name: 'Python', trades: ['SWD', 'NIT'], module: 'Python, Machine Learning and Network Automation · GENPP501' },
      { name: 'C', trades: ['SWD', 'CSA'], module: 'C Programming and Hobby Kernel Development · GENCC501' },
      { name: 'C++', trades: ['CSA'], module: 'Hobby Kernel Development and Hardware Optimisation · CSAHK501' },
      { name: 'Assembly', trades: ['CSA'], module: 'NASM Hobby Kernel Development · CSAHK501' },
      { name: 'Solidity', trades: ['SWD'], module: 'Blockchain and Smart Contracts · SWDBF501' },
    ],
  },
};

const ictLearningPaths = [
  {
    id: 'word',
    category: 'office',
    name: 'Microsoft Word',
    badge: 'W',
    color: 'bg-blue-700',
    focus: 'Create clean, professional documents.',
    topics: ['Type and format documents', 'Use tables, pictures, and page layouts', 'Create a CV, letter, and report'],
    practice: 'Prepare a professional job application with a cover letter and CV.',
  },
  {
    id: 'excel',
    category: 'office',
    name: 'Microsoft Excel',
    badge: 'X',
    color: 'bg-emerald-700',
    focus: 'Organize information and calculate results.',
    topics: ['Enter and format spreadsheet data', 'Use formulas, totals, and functions', 'Build useful charts and reports'],
    practice: 'Build a monthly budget that calculates totals and displays a chart.',
  },
  {
    id: 'powerpoint',
    category: 'office',
    name: 'Microsoft PowerPoint',
    badge: 'P',
    color: 'bg-orange-600',
    focus: 'Present ideas clearly and confidently.',
    topics: ['Design clear presentation slides', 'Add images, charts, and transitions', 'Prepare and deliver a presentation'],
    practice: 'Design and present a five-slide business or school project.',
  },
  {
    id: 'web',
    category: 'coding',
    name: 'HTML & CSS',
    badge: '</>',
    color: 'bg-cyan-700',
    focus: 'Build and style useful web pages.',
    topics: ['Create pages with semantic HTML', 'Style layouts with CSS', 'Make pages work on phones and computers'],
    practice: 'Build a responsive personal portfolio website.',
  },
  {
    id: 'javascript',
    category: 'coding',
    name: 'JavaScript',
    badge: 'JS',
    color: 'bg-amber-500',
    focus: 'Add logic and interaction to websites.',
    topics: ['Use variables, conditions, and functions', 'Handle buttons, forms, and events', 'Build interactive browser projects'],
    practice: 'Create and test an interactive quiz application.',
  },
  {
    id: 'react',
    category: 'coding',
    name: 'React',
    badge: 'R',
    color: 'bg-sky-600',
    focus: 'Build modern interactive web applications.',
    topics: ['Create reusable React components', 'Manage data with props and state', 'Build responsive application interfaces'],
    practice: 'Build an interactive learner dashboard with reusable components.',
  },
  {
    id: 'python',
    category: 'coding',
    name: 'Python',
    badge: 'Py',
    color: 'bg-indigo-700',
    focus: 'Learn programming and automation clearly.',
    topics: ['Write programs with input and output', 'Use conditions, loops, and functions', 'Solve practical problems with code'],
    practice: 'Build a marks and attendance calculator.',
  },
  {
    id: 'c',
    category: 'coding',
    name: 'C Programming',
    badge: 'C',
    color: 'bg-slate-700',
    focus: 'Understand core programming concepts.',
    topics: ['Compile and run C programs', 'Work with variables and user input', 'Organize solutions with functions'],
    practice: 'Create a small command-line management program.',
  },
];

function orderLearnerCourses(languages) {
  const officeCourses = ictLearningPaths.filter(course => course.category === 'office');
  const officeGroups = officeCourses.map(() => []);
  const otherCourses = [];
  for (const language of languages) {
    const key = language.name.toLowerCase().replace(/\s+/g, '').replace(/^(microsoft|ms)/, '');
    const index = officeCourses.findIndex(course => course.id === key);
    if (index === -1) otherCourses.push(language);
    else officeGroups[index].push({ ...language, name: officeCourses[index].name });
  }
  return [...officeGroups.flat(), ...otherCourses];
}

function curriculumTradeKey(enrollment) {
  const value = `${enrollment?.trade_code || ''} ${enrollment?.trade_name || ''}`.toLowerCase();
  if (value.includes('swd') || value.includes('software')) return 'SWD';
  if (value.includes('csa') || value.includes('computer system')) return 'CSA';
  if (value.includes('nit') || value.includes('network')) return 'NIT';
  if (value.includes('mmp') || value.includes('multimedia')) return 'MMP';
  return 'ALL';
}

function learningPathKey(path) {
  if (!path?.trade_id) return '';
  return [path?.occupation_id || '', path?.level_id || '', path?.trade_id || ''].join(':');
}

function enrollmentLearningPaths(enrollment) {
  if (enrollment?.learning_paths?.length) return enrollment.learning_paths;
  const trades = enrollment?.trades?.length
    ? enrollment.trades
    : (enrollment?.trade_id ? [{ id: enrollment.trade_id, name: enrollment.trade_name, code: enrollment.trade_code }] : []);
  return trades.map(trade => ({
    occupation_id: enrollment?.occupation_id, occupation_name: enrollment?.occupation_name, occupation_code: enrollment?.occupation_code,
    level_id: enrollment?.level_id, level_name: enrollment?.level_name, level_code: enrollment?.level_code,
    trade_id: trade.id, trade_name: trade.name, trade_code: trade.code,
  }));
}

const officeBlockNames = { word: 'Word', excel: 'Excel', powerpoint: 'PowerPoint' };

function PracticeBlock({ block, languageId, pageId, preview, done }) {
  const html = block.app === 'html';
  const name = html ? block.editorLanguage || 'HTML' : officeBlockNames[block.type] || (block.starter ? 'Coding' : 'Written');
  const steps = practiceSteps(block.instructions);
  return <section className="lesson-activity">
    <h3 className="font-bold text-[#155739]">{name} practice {done && <span>✓ Completed</span>}</h3>
    {block.starter && !html && <pre className="overflow-auto"><code>{block.starter.code}</code></pre>}
    {steps.length > 0 && <ol className="mt-2 list-decimal space-y-1 pl-6">{steps.map((step, i) => <li key={i}>{step}</li>)}</ol>}
    <a className="mt-3 inline-block rounded bg-[#082f55] px-4 py-2 font-bold text-white" target="_blank" rel="noopener noreferrer"
      href={practiceLink(block, languageId, pageId, preview)}>{html ? `Open ${name} editor` : block.starter ? 'Run code' : 'Open ' + name + ' practice'} ↗</a>
  </section>;
}

const _starterCode = {
  html: `<main class="welcome-card">
  <span class="level-tag">My first project</span>
  <h1>Hello, Rwanda! 🇷🇼</h1>
  <p>I am learning to build for the web with Global Coding Academy.</p>
  <button id="welcomeButton">Click me</button>
  <p id="message"></p>
</main>`,
  css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: Arial, sans-serif;
  background: linear-gradient(135deg, #e8f3ff, #ffffff);
  color: #12304a;
}

.welcome-card {
  width: min(520px, 82vw);
  padding: 40px;
  border-radius: 24px;
  background: white;
  box-shadow: 0 20px 50px rgba(0, 51, 102, 0.15);
  text-align: center;
}

.level-tag {
  color: #0066cc;
  font-weight: bold;
}

button {
  border: 0;
  border-radius: 10px;
  padding: 12px 20px;
  background: #ffd700;
  color: #003366;
  font-weight: bold;
  cursor: pointer;
}`,
  javascript: `const button = document.querySelector('#welcomeButton');
const message = document.querySelector('#message');

button.addEventListener('click', () => {
  message.textContent = 'Excellent — your JavaScript is working!';
});`,
};

const _levelStarterCode = {
  1: _starterCode,
  2: {
    html: `<main class="counter-card">
  <p class="eyebrow">LEVEL 2 PRACTICE</p>
  <h1>Score Counter</h1>
  <strong id="score">0</strong>
  <div class="actions">
    <button id="minus">− Subtract</button>
    <button id="add">+ Add</button>
  </div>
  <button id="reset" class="reset">Reset score</button>
</main>`,
    css: `body {
  margin: 0; min-height: 100vh; display: grid; place-items: center;
  font-family: Arial, sans-serif; background: #ecfdf5; color: #16352a;
}
.counter-card { width: min(380px, 82vw); padding: 32px; text-align: center; background: white; border-radius: 20px; box-shadow: 0 18px 45px #04785722; }
.eyebrow { color: #059669; font-size: 12px; font-weight: bold; }
#score { display: block; margin: 22px 0; font-size: 64px; }
.actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
button { border: 0; border-radius: 9px; padding: 12px; background: #059669; color: white; font-weight: bold; cursor: pointer; }
.reset { margin-top: 10px; width: 100%; background: #e5e7eb; color: #334155; }`,
    javascript: `let score = 0;
const scoreText = document.querySelector('#score');

function showScore() {
  scoreText.textContent = score;
}

document.querySelector('#add').addEventListener('click', () => { score += 1; showScore(); });
document.querySelector('#minus').addEventListener('click', () => { score -= 1; showScore(); });
document.querySelector('#reset').addEventListener('click', () => { score = 0; showScore(); });`,
  },
  3: {
    html: `<main class="quiz-card">
  <span>LEVEL 3 · QUICK QUIZ</span>
  <h1>Which language styles a web page?</h1>
  <div class="answers">
    <button data-answer="wrong">HTML</button>
    <button data-answer="correct">CSS</button>
    <button data-answer="wrong">JavaScript</button>
  </div>
  <p id="feedback">Choose one answer.</p>
</main>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: Arial, sans-serif; background: linear-gradient(135deg, #312e81, #7c3aed); color: #1e1b4b; }
.quiz-card { width: min(520px, 82vw); padding: 34px; border-radius: 22px; background: white; box-shadow: 0 20px 50px #1e1b4b55; }
span { color: #7c3aed; font-size: 12px; font-weight: bold; }
h1 { font-size: 26px; line-height: 1.25; }
.answers { display: grid; gap: 10px; }
button { padding: 13px; border: 1px solid #ddd6fe; border-radius: 10px; background: #f5f3ff; color: #4c1d95; font-weight: bold; cursor: pointer; }
button:hover { background: #ede9fe; }
#feedback { min-height: 24px; font-weight: bold; }
.correct { color: #047857; } .wrong { color: #dc2626; }`,
    javascript: `const feedback = document.querySelector('#feedback');

document.querySelectorAll('[data-answer]').forEach((button) => {
  button.addEventListener('click', () => {
    const isCorrect = button.dataset.answer === 'correct';
    feedback.textContent = isCorrect ? 'Correct! CSS controls the design.' : 'Try again. Think about colors and layout.';
    feedback.className = isCorrect ? 'correct' : 'wrong';
  });
});`,
  },
  4: {
    html: `<main class="task-app">
  <header><div><small>LEVEL 4 PROJECT</small><h1>My Task Manager</h1></div><strong id="count">2 tasks</strong></header>
  <form id="taskForm">
    <input id="taskInput" placeholder="Enter a new task" required />
    <button>Add task</button>
  </form>
  <ul id="taskList">
    <li><span>Complete HTML practice</span><button>Delete</button></li>
    <li><span>Build a small project</span><button>Delete</button></li>
  </ul>
</main>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: Arial, sans-serif; background: #f1f5f9; color: #0f172a; }
.task-app { width: min(620px, 88vw); padding: 28px; border-radius: 18px; background: white; box-shadow: 0 18px 50px #0f172a18; }
header { display: flex; align-items: center; justify-content: space-between; } small { color: #2563eb; font-weight: bold; } h1 { margin: 4px 0 18px; }
header strong { color: #64748b; font-size: 13px; }
form { display: grid; grid-template-columns: 1fr auto; gap: 8px; }
input, button { border-radius: 8px; padding: 11px; font: inherit; } input { border: 1px solid #cbd5e1; } button { border: 0; background: #2563eb; color: white; font-weight: bold; cursor: pointer; }
ul { padding: 0; list-style: none; } li { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; padding: 11px; border: 1px solid #e2e8f0; border-radius: 8px; } li button { padding: 7px 9px; background: #fee2e2; color: #b91c1c; }`,
    javascript: `const form = document.querySelector('#taskForm');
const input = document.querySelector('#taskInput');
const list = document.querySelector('#taskList');
const count = document.querySelector('#count');

function updateCount() { const total = list.children.length; count.textContent = total + (total === 1 ? ' task' : ' tasks'); }
function connectDelete(button) { button.addEventListener('click', () => { button.closest('li').remove(); updateCount(); }); }
document.querySelectorAll('li button').forEach(connectDelete);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const item = document.createElement('li');
  const text = document.createElement('span');
  const remove = document.createElement('button');
  text.textContent = input.value; remove.textContent = 'Delete';
  item.append(text, remove); list.append(item); connectDelete(remove);
  input.value = ''; updateCount();
});`,
  },
  5: {
    html: `<main class="dashboard">
  <header><div><small>LEVEL 5 PROJECT</small><h1>Expense Dashboard</h1></div><div class="total"><span>Total</span><strong id="total">RWF 0</strong></div></header>
  <form id="expenseForm">
    <input id="name" placeholder="Expense name" required />
    <input id="amount" type="number" min="1" placeholder="Amount (RWF)" required />
    <button>Add expense</button>
  </form>
  <div id="expenses" class="expenses"></div>
</main>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: Arial, sans-serif; background: #071d35; color: #0f172a; }
.dashboard { width: min(720px, 90vw); padding: 30px; border-radius: 20px; background: #f8fafc; }
header { display: flex; justify-content: space-between; align-items: center; gap: 20px; } small { color: #0284c7; font-weight: bold; } h1 { margin: 5px 0 20px; }
.total { text-align: right; } .total span { display: block; color: #64748b; font-size: 12px; } .total strong { color: #047857; font-size: 20px; }
form { display: grid; grid-template-columns: 1fr 1fr auto; gap: 8px; }
input, button { padding: 11px; border-radius: 8px; font: inherit; } input { min-width: 0; border: 1px solid #cbd5e1; } button { border: 0; background: #0284c7; color: white; font-weight: bold; cursor: pointer; }
.expenses { margin-top: 18px; display: grid; gap: 8px; } .expense { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 12px; padding: 12px; background: white; border: 1px solid #e2e8f0; border-radius: 9px; }
.expense button { padding: 6px 8px; background: #fee2e2; color: #b91c1c; }
@media (max-width: 600px) { form { grid-template-columns: 1fr; } }`,
    javascript: `let expenses = [
  { name: 'Internet bundle', amount: 5000 },
  { name: 'Transport', amount: 3000 }
];

const container = document.querySelector('#expenses');
const totalText = document.querySelector('#total');

function render() {
  container.replaceChildren();
  expenses.forEach((expense, index) => {
    const row = document.createElement('div'); row.className = 'expense';
    const name = document.createElement('strong'); name.textContent = expense.name;
    const amount = document.createElement('span'); amount.textContent = 'RWF ' + expense.amount.toLocaleString();
    const remove = document.createElement('button'); remove.textContent = 'Remove';
    remove.addEventListener('click', () => { expenses.splice(index, 1); render(); });
    row.append(name, amount, remove); container.append(row);
  });
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  totalText.textContent = 'RWF ' + total.toLocaleString();
}

document.querySelector('#expenseForm').addEventListener('submit', (event) => {
  event.preventDefault();
  expenses.push({ name: document.querySelector('#name').value, amount: Number(document.querySelector('#amount').value) });
  event.target.reset(); render();
});

render();`,
  },
};

const _languageMeta = {
  html: { label: 'HTML', detail: 'Structure', filename: 'index.html' },
  css: { label: 'CSS', detail: 'Design', filename: 'style.css' },
  javascript: { label: 'JavaScript', detail: 'Interaction', filename: 'script.js' },
};

function _buildDocument(code) {
  const escapedScript = code.javascript.replace(/<\/script/gi, '<\\/script');
  const errorBridge = `window.addEventListener('error', function (event) { window.parent.postMessage({ source: 'gca-preview', message: event.message, line: event.lineno }, '*'); }); window.addEventListener('unhandledrejection', function (event) { window.parent.postMessage({ source: 'gca-preview', message: String(event.reason) }, '*'); });`;
  return `<!doctype html><html><head><meta charset="UTF-8"><style>${code.css}</style></head><body>${code.html}<script>${errorBridge}</script><script>${escapedScript}</script></body></html>`;
}

function _validateCode(code) {
  const errors = [];
  const tagLikeLine = /^\s*(main|section|header|footer|div|form|input|button|h[1-6]|p|span|ul|li)\b[^<>]*>/i;

  code.html.split('\n').forEach((line, index) => {
    if (tagLikeLine.test(line)) {
      errors.push(`HTML line ${index + 1}: This looks like a tag but is missing "<" at the beginning.`);
    }
  });

  const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
  const openTags = [];
  const tagPattern = /<\/?([a-z][\w-]*)\b[^>]*>/gi;
  let tagMatch;
  while ((tagMatch = tagPattern.exec(code.html))) {
    const tag = tagMatch[1].toLowerCase();
    const token = tagMatch[0];
    const line = code.html.slice(0, tagMatch.index).split('\n').length;
    if (token.startsWith('</')) {
      const expected = openTags.pop();
      if (expected?.tag !== tag) {
        errors.push(`HTML line ${line}: Closing </${tag}> does not match ${expected ? `<${expected.tag}>` : 'an opening tag'}.`);
        break;
      }
    } else if (!token.endsWith('/>') && !voidTags.has(tag)) {
      openTags.push({ tag, line });
    }
  }
  if (openTags.length > 0) {
    const unclosed = openTags.at(-1);
    errors.push(`HTML line ${unclosed.line}: Missing closing tag for <${unclosed.tag}>.`);
  }

  const openBraces = (code.css.match(/{/g) || []).length;
  const closeBraces = (code.css.match(/}/g) || []).length;
  if (openBraces !== closeBraces) {
    const line = code.css.split('\n').length;
    errors.push(`CSS line ${line}: ${openBraces > closeBraces ? 'Missing a closing "}".' : 'There is an extra closing "}".'}`);
  }

  try {
    new Function(code.javascript);
  } catch (error) {
    const stackLine = error.stack?.match(/<anonymous>:(\d+):\d+/)?.[1];
    const line = stackLine ? Math.max(1, Number(stackLine) - 2) : 1;
    errors.push(`JavaScript line ${line}: ${error.message}`);
  }

  return errors;
}

function updateLessonLocation(owner, language, page) {
  const url = new URL(location.href);
  if (language) url.searchParams.set('language', language);
  else url.searchParams.delete('language');
  if (page) url.searchParams.set('page', page);
  else url.searchParams.delete('page');
  history.replaceState(history.state, '', url);
  rememberLesson(owner, language, page);
}

export default function LandingPage() {
  const [profileUser, setProfileUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem('gcaUser');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });
  const [savedEnrollment, setEnrollment] = useState(() => {
    try {
      const storedEnrollment = localStorage.getItem('gcaEnrollment');
      return storedEnrollment ? JSON.parse(storedEnrollment) : null;
    } catch {
      return null;
    }
  });
  const isAdmin = profileUser?.role === 'Admin' && Boolean(localStorage.getItem('gcaAuthToken'));
  const preview = useAdminPreview(isAdmin);
  const previewId = preview.path ? previewKey(preview.path) : '';
  const enrollment = isAdmin ? {
    full_name: [profileUser.first_name, profileUser.last_name].filter(Boolean).join(' ') || profileUser.username,
    trade_id: preview.path?.trade_id, occupation_name: preview.path?.occupation,
    level_name: preview.path?.level, trade_name: preview.path?.trade,
  } : savedEnrollment;
  const owner = learnerId(profileUser, savedEnrollment);
  const loginRequested = new URLSearchParams(location.search).get('signin') === '1';
  const [showEnrollment, setShowEnrollment] = useState(loginRequested);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [accountPaths, setAccountPaths] = useState([]);
  const [accountOccupations, setAccountOccupations] = useState([]);
  const [accountOccupationId, setAccountOccupationId] = useState('');
  const [accountLevels, setAccountLevels] = useState([]);
  const [accountLevelId, setAccountLevelId] = useState('');
  const [accountTrades, setAccountTrades] = useState([]);
  const [accountTradeIds, setAccountTradeIds] = useState([]);
  const [accountTradeSaving, setAccountTradeSaving] = useState(false);
  const [accountTradeError, setAccountTradeError] = useState('');
  const [profileImageSaving, setProfileImageSaving] = useState(false);
  const [profileImageError, setProfileImageError] = useState('');
  const [weeklyBestLearners, setWeeklyBestLearners] = useState([]);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [showMobileLanguageSidebar, setShowMobileLanguageSidebar] = useState(false);
  const [showMobileProgress, setShowMobileProgress] = useState(false);
  const [selectedLearningPath, setSelectedLearningPath] = useState('word');
  const [catalog, setCatalog] = useState(null);
  const learningPaths = enrollmentLearningPaths(enrollment);
  const learningPathKeys = learningPaths.map(learningPathKey);
  const [selectedEnrollmentPath, setSelectedEnrollmentPath] = useState(() => {
    const rememberedPath = localStorage.getItem('gcaSelectedLearningPath');
    if (learningPathKeys.includes(rememberedPath)) return rememberedPath;
    const rememberedTrade = localStorage.getItem('gcaSelectedTrade');
    return learningPathKey(learningPaths.find(path => path.trade_id === rememberedTrade) || learningPaths[0]);
  });
  const activeEnrollmentPath = learningPaths.find(path => learningPathKey(path) === selectedEnrollmentPath) || learningPaths[0];
  const activeEnrollmentPathKey = learningPathKey(activeEnrollmentPath);
  const activeTradeId = activeEnrollmentPath?.trade_id || '';
  const hasLearningAccess = Boolean(enrollment);
  const currentCatalog = catalog?.tradeId === activeTradeId ? catalog : null;
  const packageLoading = Boolean(activeTradeId && !currentCatalog);
  const { languages: packageLanguages = [], chapters: packageChapters = {}, pages: packagePages = {}, error: packageError = '' } = currentCatalog || {};
  const [selectedPackageLanguage, setSelectedPackageLanguage] = useState('');
  const progressOwner = !isAdmin && enrollment && owner;
  const resumeProgressState = usePracticeProgress(progressOwner);
  const progressState = usePracticeProgress(progressOwner, selectedPackageLanguage);
  const resumeProgress = resumeProgressState?.data;
  const progress = progressState?.data;
  const [expandedChapter, setExpandedChapter] = useState('');
  const [pageSelection, setPageSelection] = useState({ pageId: '' });
  const selectedPackagePage = pageSelection.pageId;
  const publishedPageRef = useRef(null);
  const [_selectedLevel, setSelectedLevel] = useState(1);
  const [selectedLesson, setSelectedLesson] = useState({ levelId: 1, type: 'overview', index: 0 });
  const [_expandedTocLevel, setExpandedTocLevel] = useState(1);
  const darkMode = false;
  const [curriculumLanguage] = useState('HTML');
  const selectedRtqfLevel = Number(String(activeEnrollmentPath?.level_name || enrollment?.level_name || '').match(/\d+/)?.[0]);
  const rtqfLevel = rtqfCurriculum[selectedRtqfLevel] ? selectedRtqfLevel : 3;
  const curriculumTrade = curriculumTradeKey({ trade_name: activeEnrollmentPath?.trade_name, trade_code: activeEnrollmentPath?.trade_code });

  const matchingCurriculumLanguages = rtqfCurriculum[rtqfLevel].languages.filter((language) => curriculumTrade === 'ALL' || language.trades.includes(curriculumTrade));
  const curriculumLanguages = matchingCurriculumLanguages.length ? matchingCurriculumLanguages : rtqfCurriculum[rtqfLevel].languages;
  const selectedCurriculumLanguage = curriculumLanguages.find((language) => language.name === curriculumLanguage) || curriculumLanguages[0];
  const selectedLearningCourse = ictLearningPaths.find((course) => course.id === selectedLearningPath) || ictLearningPaths[0];
  const enrollmentLabel = selectedLearningCourse.category === 'coding' ? 'Enroll in Coding' : 'Enroll in ICT';
  const activeLevel = levels.find((level) => level.id === selectedLesson.levelId) || levels[0];
  const activeConcept = activeLevel.concepts[selectedLesson.index];
  const activeStep = activeLevel.steps[selectedLesson.index];
  const lessonPages = levels.flatMap((level) => [
    { levelId: level.id, type: 'overview', index: 0, label: `Level ${level.id}: ${level.name}` },
    ...level.concepts.map((concept, index) => ({ levelId: level.id, type: 'concept', index, label: concept })),
    ...level.steps.map((step, index) => ({ levelId: level.id, type: 'step', index, label: `Step ${index + 1}` })),
  ]);
  const currentPageIndex = lessonPages.findIndex((page) => (
    page.levelId === selectedLesson.levelId && page.type === selectedLesson.type && page.index === selectedLesson.index
  ));
  const previousPage = currentPageIndex > 0 ? lessonPages[currentPageIndex - 1] : null;
  const nextPage = currentPageIndex < lessonPages.length - 1 ? lessonPages[currentPageIndex + 1] : null;
  const accountName = [profileUser?.first_name, profileUser?.last_name].filter(Boolean).join(' ') || profileUser?.name || profileUser?.username || '';
  const fullName = enrollment?.full_name || 'Sample learner';
  const occupation = activeEnrollmentPath?.occupation_name || enrollment?.occupation_name || 'Choose occupation';
  const enrolledLevel = activeEnrollmentPath?.level_name || enrollment?.level_name || 'Choose level';
  const enrolledTrade = [...new Set(learningPaths.map(path => path.trade_name).filter(Boolean))].join(', ') || 'Choose trade';
  const displayedProgress = progress ? (progress.total ? Math.floor(100 * progress.completed / progress.total) : 0) : null;
  const profileImage = profileImageUrl(profileUser?.profile_image || profileUser?.profileImage || profileUser?.avatar_url) || '';
  const selectedPackageLanguageRecord = packageLanguages.find(item => item.id === selectedPackageLanguage);
  const selectedLanguageName = selectedPackageLanguageRecord?.name || '';
  const selectedLanguageChapters = packageChapters[selectedPackageLanguage] || [];
  const publishedLessonPages = selectedLanguageChapters.flatMap((chapter) => packagePages[chapter.id] || []);
  const activePackagePage = Object.values(packagePages).flat().find((page) => page.id === selectedPackagePage);
  const activities = activePackagePage ? exercisesOnPage(activePackagePage, selectedLanguageName) : [];
  const showEmptyLesson = enrollment && !activePackagePage && (!activeTradeId || !packageLoading);
  const activePackagePageIndex = publishedLessonPages.findIndex((page) => page.id === selectedPackagePage);
  const previousPackagePage = activePackagePageIndex > 0 ? publishedLessonPages[activePackagePageIndex - 1] : null;
  const nextPackagePage = activePackagePageIndex >= 0 && activePackagePageIndex < publishedLessonPages.length - 1 ? publishedLessonPages[activePackagePageIndex + 1] : null;

  useLayoutEffect(() => {
    const stage = publishedPageRef.current;
    if (!pageSelection.scroll || !stage) return;
    const heading = pageSelection.headingIndex != null
      ? stage.querySelectorAll(`.chapter-rich-text :is(${lessonHeadingSelector})`)[pageSelection.headingIndex]
      : null;
    (heading || stage).scrollIntoView({ block: 'start' });
  }, [pageSelection]);

  useEffect(() => {
    if (hasLearningAccess) return;
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/learners/weekly-best`)
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || 'Unable to load the weekly learner.');
        if (!cancelled) setWeeklyBestLearners(payload.learners || []);
      })
      .catch(() => { if (!cancelled) setWeeklyBestLearners([]); });
    return () => { cancelled = true; };
  }, [hasLearningAccess]);

  useEffect(() => {
    if (!showAccount) return;
    const controller = new AbortController();
    fetch(`${API_BASE_URL}/api/occupations`, { signal: controller.signal })
      .then(async response => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || 'Unable to load occupations.');
        setAccountOccupations(payload.occupations || []);
      })
      .catch(error => { if (!controller.signal.aborted) setAccountTradeError(error.message); });
    return () => controller.abort();
  }, [showAccount]);

  useEffect(() => {
    if (!showAccount || !accountOccupationId) return;
    const controller = new AbortController();
    fetch(`${API_BASE_URL}/api/occupations/${accountOccupationId}/levels`, { signal: controller.signal })
      .then(async response => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || 'Unable to load levels.');
        setAccountLevels(payload.levels || []);
      })
      .catch(error => { if (!controller.signal.aborted) setAccountTradeError(error.message); });
    return () => controller.abort();
  }, [showAccount, accountOccupationId]);

  useEffect(() => {
    if (!showAccount || !accountLevelId) return;
    const controller = new AbortController();
    fetch(`${API_BASE_URL}/api/levels/${accountLevelId}/trades`, { signal: controller.signal })
      .then(async response => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || 'Unable to load trades.');
        setAccountTrades(payload.trades || []);
      })
      .catch(error => { if (!controller.signal.aborted) setAccountTradeError(error.message); });
    return () => controller.abort();
  }, [showAccount, accountLevelId]);

  const openCatalog = useEffectEvent(loaded => {
    setCatalog(loaded);
    const direct = Object.fromEntries(new URLSearchParams(location.search));
    const pending = pendingLesson(owner);
    const targets = [direct, (pending?.preview || '') === previewId && pending, !isAdmin && lastLesson(owner)];
    const result = resumeLesson(loaded, targets, resumeProgress);
    forgetPendingLesson();
    if (result?.activity) {
      location.replace(practiceLink(result.activity, result.language.id, result.page.id, previewId));
      return;
    }
    const language = result?.language || loaded.languages[0];
    const page = result?.page;
    setSelectedPackageLanguage(language?.id || '');
    setExpandedChapter(page?.chapter_id || loaded.chapters[language?.id]?.[0]?.id || '');
    setPageSelection({ pageId: page?.id || '' });
    updateLessonLocation(isAdmin ? '' : owner, language?.id, page?.id);
  });

  const readyToResume = isAdmin || !owner || Boolean(resumeProgressState);
  useEffect(() => {
    if (!activeTradeId || !readyToResume) return;
    const controller = new AbortController();
    const { signal } = controller;
    getTradeLanguages(activeTradeId, signal)
      .then(async items => {
        const languages = orderLearnerCourses(items);
        const groups = await Promise.all(languages.map(language => loadPublishedLanguage(language, signal)));
        if (!signal.aborted) openCatalog({ tradeId: activeTradeId, languages,
          chapters: Object.fromEntries(groups.map(group => [group.languageId, group.chapters])),
          pages: Object.fromEntries(groups.flatMap(group => group.pageEntries)) });
      })
      .catch(error => { if (!signal.aborted) setCatalog({ tradeId: activeTradeId, error: error.message }); });
    return () => controller.abort();
  }, [activeTradeId, owner, readyToResume]);

  const _selectLevel = (levelId) => {
    if (!enrollment) { setShowEnrollment(true); return; }
    setSelectedLevel(levelId);
    setExpandedTocLevel(levelId);
    setSelectedLesson({ levelId, type: 'overview', index: 0 });
  };

  const selectLessonItem = (levelId, type, index) => {
    if (!enrollment) { setShowEnrollment(true); return; }
    setSelectedLevel(levelId);
    setExpandedTocLevel(levelId);
    setSelectedLesson({ levelId, type, index });
  };

  const selectStudentLanguage = (languageId) => {
    const chapters = packageChapters[languageId] || [];
    const firstPage = chapters.flatMap((chapter) => packagePages[chapter.id] || [])[0];
    setSelectedPackageLanguage(languageId);
    setExpandedChapter(firstPage?.chapter_id || '');
    setPageSelection({ pageId: firstPage?.id || '' });
    setShowMobileLanguageSidebar(false);
    updateLessonLocation(isAdmin ? '' : owner, languageId, firstPage?.id);
  };

  const selectPublishedPage = (page, headingIndex) => {
    setPageSelection({ pageId: page.id, headingIndex, scroll: true });
    setExpandedChapter(page.chapter_id);
    setShowMobileSidebar(false);
    updateLessonLocation(isAdmin ? '' : owner, selectedPackageLanguage, page.id);
  };

  const uploadProfileImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!/^image\/(?:jpeg|png|webp)$/i.test(file.type)) {
      setProfileImageError('Choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setProfileImageError('Choose an image smaller than 10 MB.');
      return;
    }
    const token = localStorage.getItem('gcaAuthToken');
    if (!token) {
      goToLearningLogin(token);
      return;
    }
    setProfileImageSaving(true);
    setProfileImageError('');
    try {
      const profile_image = await prepareProfileImage(file);
      const response = await fetch(`${API_BASE_URL}/api/users/me/profile-image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ profile_image }),
      });
      const payload = await response.json().catch(() => ({}));
      if (response.status === 401) { goToLearningLogin(token); return; }
      if (!response.ok) throw new Error(payload.message || 'Unable to update the profile image.');
      const nextUser = { ...(profileUser || {}), profile_image: payload.profile_image };
      localStorage.setItem('gcaUser', JSON.stringify(nextUser));
      setProfileUser(nextUser);
    } catch (error) {
      setProfileImageError(error.message);
    } finally {
      setProfileImageSaving(false);
    }
  };

  const signOut = () => {
    forgetPendingLesson();
    clearLearningSession();
    location.replace('/');
  };

  const openAccount = () => {
    setAccountPaths(learningPaths);
    setAccountOccupationId('');
    setAccountLevelId('');
    setAccountTradeIds([]);
    setAccountTradeError('');
    setAccountOccupations([]);
    setAccountLevels([]);
    setAccountTrades([]);
    setShowAccount(true);
    setShowProfileMenu(false);
  };

  const selectEnrollmentPath = (pathKey) => {
    const path = learningPaths.find(item => learningPathKey(item) === pathKey);
    setSelectedEnrollmentPath(pathKey);
    localStorage.setItem('gcaSelectedLearningPath', pathKey);
    if (path?.trade_id) localStorage.setItem('gcaSelectedTrade', path.trade_id);
    setShowMobileSidebar(false);
  };

  const addAccountPaths = () => {
    if (!accountOccupationId || !accountLevelId || accountTradeIds.length === 0) {
      setAccountTradeError('Choose an occupation, level, and at least one trade.');
      return;
    }
    const selectedOccupation = accountOccupations.find(item => item.id === accountOccupationId);
    const selectedLevel = accountLevels.find(item => item.id === accountLevelId);
    const additions = accountTradeIds.map(tradeId => {
      const trade = accountTrades.find(item => item.id === tradeId);
      return {
        occupation_id: accountOccupationId, occupation_name: selectedOccupation?.name || '', occupation_code: selectedOccupation?.code || '',
        level_id: accountLevelId, level_name: selectedLevel?.name || '', level_code: selectedLevel?.code || '',
        trade_id: tradeId, trade_name: trade?.name || '', trade_code: trade?.code || '',
      };
    });
    setAccountPaths(current => [...current, ...additions].filter((path, index, all) => all.findIndex(item => learningPathKey(item) === learningPathKey(path)) === index));
    setAccountTradeIds([]);
    setAccountTradeError('');
  };

  const saveAccountPaths = async () => {
    if (accountPaths.length === 0) { setAccountTradeError('Add at least one learning path.'); return; }
    setAccountTradeSaving(true);
    setAccountTradeError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/enrollments/me/paths`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('gcaAuthToken') || ''}` },
        body: JSON.stringify({ learning_paths: accountPaths.map(path => ({ occupation_id: path.occupation_id, level_id: path.level_id, trade_id: path.trade_id })) }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.detail || payload.message || 'Unable to update your learning paths.');
      const nextEnrollment = {
        ...savedEnrollment, ...payload,
      };
      const nextUser = { ...profileUser, ...payload };
      const availablePathKeys = payload.learning_paths.map(learningPathKey);
      if (!availablePathKeys.includes(activeEnrollmentPathKey)) {
        const nextPathKey = learningPathKey(payload.learning_paths[0]);
        setSelectedEnrollmentPath(nextPathKey);
        localStorage.setItem('gcaSelectedLearningPath', nextPathKey);
        localStorage.setItem('gcaSelectedTrade', payload.learning_paths[0].trade_id);
      }
      localStorage.setItem('gcaEnrollment', JSON.stringify(nextEnrollment));
      localStorage.setItem('gcaUser', JSON.stringify(nextUser));
      setEnrollment(nextEnrollment);
      setProfileUser(nextUser);
    } catch (error) {
      setAccountTradeError(error.message);
    } finally {
      setAccountTradeSaving(false);
    }
  };

  function closeEnrollment() {
    forgetPendingLesson();
    if (loginRequested) history.replaceState(history.state, '', '/');
    setShowEnrollment(false);
  }

  function enterLearning(savedEnrollment, savedUser) {
    const pending = pendingLesson(learnerId(savedUser, savedEnrollment));
    if (savedUser?.role === 'Admin' && pending?.preview) {
      location.replace('/?' + new URLSearchParams({ preview: pending.preview }));
      return;
    }
    if (loginRequested) history.replaceState(history.state, '', '/');
    setEnrollment(savedEnrollment);
    setProfileUser(savedUser);
    setShowEnrollment(false);
  }

  return (
    <div className={`w-full text-xs ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-900'}`}>
      {showEnrollment && !enrollment && (
        <EnrollmentGate
          initialName={accountName}
          initialMode={loginRequested ? 'login' : 'choose'}
          onClose={closeEnrollment}
          onEnrolled={enterLearning}
        />
      )}
      {showAccount && enrollment && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-[#082f55]/65 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="My account">
          <section className="relative max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 text-left text-slate-900 shadow-2xl sm:p-7 lg:max-w-5xl">
            <button type="button" onClick={() => setShowAccount(false)} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-xl text-slate-600" aria-label="Close account">×</button>
            <div className="lg:grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-8">
              <div className="min-w-0 lg:border-r lg:border-slate-200 lg:pr-8">
                <div className="flex items-center gap-4 pr-10">
                  <UserAvatar src={profileImage} alt={`${fullName} profile`} className="h-24 w-24 shrink-0 rounded-2xl border-4 border-blue-50 object-cover shadow-md" />
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-blue-700">Profile image</p>
                    <label className={`mt-2 inline-flex cursor-pointer items-center rounded-lg bg-[#082f55] px-4 py-2.5 text-xs font-black text-white ${profileImageSaving ? 'pointer-events-none opacity-60' : 'hover:bg-[#0b416f]'}`}>
                      {profileImageSaving ? 'Uploading…' : 'Upload new image'}
                      <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={uploadProfileImage} disabled={profileImageSaving} />
                    </label>
                  </div>
                </div>
                {profileImageError && <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">{profileImageError}</p>}
                <h2 className="mt-4 break-words text-2xl font-black text-[#082f55]">{fullName}</h2>
                <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <div><dt className="text-xs font-bold uppercase text-slate-500">Username</dt><dd className="mt-1 break-words font-bold">{profileUser?.username || enrollment.login_username || enrollment.student_id_number || 'Student account'}</dd></div>
                  <div><dt className="text-xs font-bold uppercase text-slate-500">Occupation</dt><dd className="mt-1 break-words font-bold">{occupation}</dd></div>
                  <div><dt className="text-xs font-bold uppercase text-slate-500">Level</dt><dd className="mt-1 break-words font-bold">{enrolledLevel}</dd></div>
                  <div><dt className="text-xs font-bold uppercase text-slate-500">Trades</dt><dd className="mt-1 break-words font-bold">{enrolledTrade}</dd></div>
                </dl>
              </div>
              <div className="mt-6 min-w-0 border-t border-slate-200 pt-5 lg:mt-0 lg:border-t-0 lg:pt-0">
              <h3 className="text-lg font-black text-[#082f55]">Manage occupations, levels &amp; trades</h3>
              <p className="mt-1 text-xs text-slate-500">Add more occupations, levels, and trades to your account.</p>
              <div className="mt-3 grid max-h-40 gap-2 overflow-y-auto pr-1">
                {accountPaths.map(path => <div key={learningPathKey(path)} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-xs"><span className="min-w-0 flex-1 font-bold text-[#082f55]">{path.occupation_name} · {path.level_name} · {path.trade_name}</span><button type="button" onClick={() => setAccountPaths(current => current.filter(item => learningPathKey(item) !== learningPathKey(path)))} className="text-lg font-bold text-red-500" aria-label={`Remove ${path.trade_name}`}>×</button></div>)}
              </div>
              <div className="mt-4 grid gap-2 rounded-xl bg-slate-50 p-3">
                <select className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm" aria-label="Add occupation" value={accountOccupationId} onChange={event => { setAccountOccupationId(event.target.value); setAccountLevelId(''); setAccountTradeIds([]); setAccountLevels([]); setAccountTrades([]); }}><option value="">Choose occupation</option>{accountOccupations.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
                <select className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm" aria-label="Add level" value={accountLevelId} disabled={!accountOccupationId} onChange={event => { setAccountLevelId(event.target.value); setAccountTradeIds([]); setAccountTrades([]); }}><option value="">Choose level</option>{accountLevels.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
                {accountLevelId && <div className="grid max-h-32 gap-1 overflow-y-auto">{accountTrades.map(trade => <label key={trade.id} className="flex cursor-pointer items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm"><input type="checkbox" checked={accountTradeIds.includes(trade.id)} onChange={() => setAccountTradeIds(current => current.includes(trade.id) ? current.filter(id => id !== trade.id) : [...current, trade.id])} className="h-4 w-4 accent-blue-700" /><span className="font-bold">{trade.name}</span></label>)}</div>}
                <button type="button" onClick={addAccountPaths} disabled={!accountLevelId || accountTradeIds.length === 0} className="rounded-lg border border-blue-300 bg-white px-3 py-2.5 text-xs font-black text-blue-700 disabled:opacity-50">+ Add selected path</button>
              </div>
              {accountTradeError && <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">{accountTradeError}</p>}
              <button type="button" onClick={saveAccountPaths} disabled={accountTradeSaving || accountPaths.length === 0} className="mt-4 rounded-lg bg-[#082f55] px-4 py-2.5 text-xs font-black text-white disabled:opacity-50">{accountTradeSaving ? 'Saving…' : 'Save learning paths'}</button>
              </div>
            </div>
          </section>
        </div>
      )}
      <main id="practice" className="flex min-h-svh w-full flex-col lg:h-svh">
        <section className={`practice-header shrink-0 border-b px-0 py-2 text-left lg:px-3 ${darkMode ? 'border-slate-700 bg-slate-950 text-white' : 'border-slate-300 bg-white text-slate-900'}`}>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 lg:flex lg:justify-between">
            <div className="brand-block flex min-w-0 items-center gap-3">
              <img src={logo} alt="Global Coding Academy logo" className="brand-logo h-11 w-11 shrink-0 rounded-full object-cover" />
              <div className="brand-copy hidden min-w-0 lg:block">
                <p className="brand-name">Global Coding Academy</p>
                <p className="brand-slogan"><span aria-hidden="true" />Code Today. Build Tomorrow.</p>
              </div>
              <Link to="/about" className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 px-2.5 text-xs font-black text-[#082f55] transition hover:border-blue-300 hover:bg-blue-100" aria-label="About Global Coding Academy">
                <span className="lg:hidden" aria-hidden="true">i</span><span className="hidden lg:inline">About</span>
              </Link>
            </div>
            {!enrollment && <div className="language-center guest-track-center hidden w-full min-w-0 max-w-xl items-center gap-2 rounded-xl border border-blue-800 bg-gradient-to-r from-[#061f3a] via-[#082f55] to-[#0b416f] px-2.5 py-2 shadow-sm shadow-blue-950/20 lg:mx-3 lg:flex lg:flex-1">
              <div className="learning-track-switch flex min-w-0 flex-1 items-center justify-center gap-2 overflow-x-auto">
                  <button type="button" onClick={() => setSelectedLearningPath('word')} aria-pressed={selectedLearningCourse.category === 'office'} className={`group flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-xs font-black tracking-wide transition duration-200 hover:-translate-y-0.5 hover:shadow-lg ${selectedLearningCourse.category === 'office' ? 'bg-white text-[#082f55] ring-2 ring-[#ffd700]' : 'bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/20'}`}><span className={`grid h-6 w-6 place-items-center rounded-md text-sm ${selectedLearningCourse.category === 'office' ? 'bg-blue-100 text-blue-700' : 'bg-white/15'}`}>✦</span><span className="learning-track-label">Learn ICT</span></button>
                  <button type="button" onClick={() => setSelectedLearningPath('web')} aria-pressed={selectedLearningCourse.category === 'coding'} className={`group flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-xs font-black tracking-wide transition duration-200 hover:-translate-y-0.5 hover:shadow-lg ${selectedLearningCourse.category === 'coding' ? 'bg-[#ffd700] text-[#082f55] ring-2 ring-white' : 'bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/20'}`}><span className={`grid h-6 w-6 place-items-center rounded-md font-mono text-[10px] ${selectedLearningCourse.category === 'coding' ? 'bg-[#082f55] text-white' : 'bg-white/15'}`}>&lt;/&gt;</span><span className="learning-track-label">Coding</span></button>
              </div>
            </div>}
            <div className="flex items-center justify-end gap-1.5 lg:hidden">
              {enrollment && <button type="button" onClick={() => { setShowMobileLanguageSidebar(true); setShowMobileSidebar(false); }} className="flex min-w-0 items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-2 text-xs font-black text-[#082f55]" aria-expanded={showMobileLanguageSidebar} aria-controls="language-sidebar"><span aria-hidden="true">文</span><span className="max-w-20 truncate">{packageLanguages.find(item => item.id === selectedPackageLanguage)?.name || 'Languages'}</span></button>}
              <button type="button" onClick={() => { setShowMobileSidebar(true); setShowMobileLanguageSidebar(false); }} className="flex items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-2 text-xs font-black text-[#082f55]" aria-expanded={showMobileSidebar} aria-controls="learning-sidebar"><span aria-hidden="true">☰</span> Lessons</button>
            </div>
            <div className={`flex-wrap items-stretch gap-2 lg:justify-end ${enrollment ? 'profile-meta col-span-2 flex' : 'hidden lg:flex'}`}>
              {!enrollment && <div className="office-invite flex min-w-0 items-center gap-3 rounded-xl border border-blue-700 bg-[#082f55] px-3 py-2.5 text-white shadow-md sm:px-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 text-lg text-[#ffd700]" aria-hidden="true">✦</span>
                <div className="min-w-0 flex-1"><span className="block text-[9px] font-black uppercase tracking-[0.14em] text-[#ffd700]">Practical learning paths</span><strong className="office-invite-message mt-1 block text-xs leading-5 sm:text-sm">Microsoft Office, programming, React &amp; coding projects</strong></div>
                <button type="button" onClick={() => { setSelectedLearningPath('web'); setShowEnrollment(true); }} className="shrink-0 rounded-lg bg-[#ffd700] px-4 py-2 font-black text-[#082f55] shadow-sm hover:bg-[#f5ca00]">Enroll in Coding</button>
              </div>}
              {enrollment && <>
              {!isAdmin && <div className="mobile-progress-wrap relative lg:hidden">
                <button type="button" onClick={() => setShowMobileProgress(current => !current)} className="mobile-progress-control" aria-expanded={showMobileProgress} aria-label={`${selectedLanguageName || 'Language'} progress ${displayedProgress === null ? 'not available' : displayedProgress + '%'}`}><span aria-hidden="true">◔</span><strong>{displayedProgress === null ? '—' : displayedProgress + '%'}</strong></button>
                {showMobileProgress && <div className="mobile-progress-popover" role="status"><strong>{selectedLanguageName ? `${selectedLanguageName} progress` : 'Language progress'}</strong><span>{progress ? `${progress.completed} completed · ${progress.remaining} remaining` : 'Progress is loading…'}</span>{progressState?.error && <small role="alert">{progressState.error}</small>}<span className="progress-track" aria-hidden="true"><span style={{ width: (displayedProgress || 0) + '%' }} /></span></div>}
              </div>}
              <label className="mobile-learning-path lg:hidden">
                <select aria-label="Choose level and learning path" value={activeEnrollmentPathKey} onChange={(event) => selectEnrollmentPath(event.target.value)}>
                  {learningPaths.map(path => <option key={learningPathKey(path)} value={learningPathKey(path)}>{[path.level_name, path.trade_name].filter(Boolean).join(' · ')}</option>)}
                </select>
              </label>
              {!isAdmin && <div className="profile-meta-card progress-card desktop-progress-card" aria-live="polite">
                <span>{selectedLanguageName ? `${selectedLanguageName} progress` : 'Language progress'}</span>
                <strong>{displayedProgress === null ? '—' : displayedProgress + '%'}</strong>
                {progress && <span>{progress.completed} completed · {progress.remaining} remaining</span>}
                {progressState?.error && <small role="alert">{progressState.error}</small>}
                <span className="progress-track" aria-hidden="true"><span style={{ width: (displayedProgress || 0) + '%' }} /></span>
              </div>}
              <div className="profile-meta-card hidden 2xl:block">
                <span>Occupation</span>
                <strong>{occupation}</strong>
              </div>
              <div className="profile-meta-card hidden xl:block">
                <span>Level</span>
                <strong>{enrolledLevel}</strong>
              </div>
              <label className="profile-meta-card trade-card desktop-learning-path-card">
                <span className="learning-path-label">Learning path</span>
                <select aria-label="Choose a learning path" value={activeEnrollmentPathKey} onChange={(event) => selectEnrollmentPath(event.target.value)}>
                  {learningPaths.map((path) => <option key={learningPathKey(path)} value={learningPathKey(path)}>{[path.occupation_name, path.level_name, path.trade_name].filter(Boolean).join(' · ')}</option>)}
                </select>
              </label>
              <div className="profile-card relative flex items-center gap-2">
                <div className="min-w-0 text-right">
                  <strong className="block max-w-40 truncate" title={fullName}>{fullName}</strong>
                </div>
                {enrollment ? <button type="button" onClick={() => setShowProfileMenu((current) => !current)} className="rounded-full" aria-expanded={showProfileMenu} aria-label="Open profile menu"><UserAvatar src={profileImage} alt={`${fullName} profile`} className="h-8 w-8 rounded-full object-cover" /></button> : <UserAvatar src={profileImage} alt={`${fullName} profile`} className="h-8 w-8 rounded-full object-cover" />}
                {showProfileMenu && enrollment && <div className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-44 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 text-left shadow-xl">
                  <button type="button" onClick={openAccount} className="block w-full px-4 py-2.5 text-left text-sm font-bold text-[#082f55] hover:bg-slate-100">My account</button>
                  <button type="button" onClick={signOut} className="block w-full border-t border-slate-100 px-4 py-2.5 text-left text-sm font-bold text-red-600 hover:bg-red-50">Sign out</button>
                </div>}
              </div>
              </>}
            </div>
          </div>
          {isAdmin && <CurriculumFilters preview={preview} />}
          {enrollment && <div className="mt-2 hidden min-w-0 border-t border-slate-200 pt-2 lg:block">
            <div role="group" aria-label="Choose a language" className="language-row flex min-w-0 items-center gap-2 overflow-x-auto">
              {packageLoading && <span className="px-2 text-[11px] text-slate-500">Loading…</span>}
              {packageLanguages.map((language) => {
                const selected = selectedPackageLanguage === language.id;
                return <button type="button" key={language.id || language.name} onClick={() => selectStudentLanguage(language.id)} aria-pressed={selected} className={`shrink-0 px-2 py-1 text-[11px] font-bold transition ${selected ? 'border-b-2 border-[#ffd700] text-[#082f55]' : 'text-slate-500 hover:text-blue-800'}`}>{language.name}</button>;
              })}
            </div>
          </div>}
        </section>

        <section className={`flex flex-1 lg:min-h-0 lg:overflow-hidden ${darkMode ? 'bg-slate-950' : 'bg-white'}`}>
          {showMobileSidebar && <button type="button" className="fixed inset-0 z-40 bg-slate-950/55 lg:hidden" onClick={() => setShowMobileSidebar(false)} aria-label="Close lesson menu" />}
          {enrollment && showMobileLanguageSidebar && <button type="button" className="fixed inset-0 z-40 bg-slate-950/55 lg:hidden" onClick={() => setShowMobileLanguageSidebar(false)} aria-label="Close language menu" />}
          {enrollment && <aside id="language-sidebar" className={`language-sidebar fixed inset-y-0 right-0 z-50 flex h-full w-[min(82vw,300px)] flex-col overflow-y-auto border-l bg-white text-left shadow-2xl transition-transform duration-200 lg:hidden ${showMobileLanguageSidebar ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="flex items-center justify-between border-b border-slate-200 px-3 py-3"><strong className="text-[#082f55]">Languages</strong><button type="button" onClick={() => setShowMobileLanguageSidebar(false)} className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-lg text-slate-600" aria-label="Close language menu">×</button></div>
            <nav className="grid gap-1 p-2" aria-label="Choose a language">
              {packageLoading && <p className="px-3 py-4 text-sm text-slate-500">Loading languages…</p>}
              {!packageLoading && packageLanguages.length === 0 && <p className="px-3 py-4 text-sm text-slate-500">No languages are available for this learning path.</p>}
              {packageLanguages.map(language => {
                const selected = selectedPackageLanguage === language.id;
                return <button type="button" key={language.id || language.name} onClick={() => selectStudentLanguage(language.id)} aria-pressed={selected} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-bold ${selected ? 'bg-[#082f55] text-white' : 'bg-slate-100 text-[#082f55] hover:bg-blue-100'}`}><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md text-xs ${selected ? 'bg-[#ffd700] text-[#082f55]' : 'bg-white text-blue-700'}`} aria-hidden="true">{language.name?.trim().slice(0, 2).toUpperCase()}</span><span className="min-w-0 flex-1 wrap-anywhere">{language.name}</span>{selected && <span aria-hidden="true">✓</span>}</button>;
              })}
            </nav>
          </aside>}
          <aside id="learning-sidebar" className={`practice-sidebar fixed inset-y-0 left-0 z-50 flex h-full shrink-0 flex-col overflow-y-auto border-r text-left shadow-2xl transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0 lg:shadow-none ${enrollment ? 'w-[min(92vw,360px)] lg:w-[clamp(288px,32vw,368px)]' : 'w-[min(85vw,300px)] lg:w-[260px]'} ${showMobileSidebar ? 'translate-x-0' : '-translate-x-full'} ${darkMode ? 'border-slate-700 bg-slate-900 text-white' : 'border-slate-300 bg-slate-50 text-slate-900'}`}>
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3 py-3 lg:hidden"><strong className="text-[#082f55]">Learning menu</strong><button type="button" onClick={() => setShowMobileSidebar(false)} className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-lg text-slate-600" aria-label="Close lesson menu">×</button></div>

            <nav className="flex-1 overflow-y-auto py-2" aria-label="Lesson table of contents">
              {enrollment && packageLoading && <p className="px-3 py-4 text-slate-500">Loading your languages…</p>}
              {enrollment && packageError && <p className="mx-3 my-3 rounded bg-red-50 px-3 py-2 text-red-700">{packageError}</p>}
              {enrollment && !packageLoading && !packageError && packageLanguages.length === 0 && <p className="px-3 py-4 text-slate-500">{isAdmin && !previewId ? 'Choose an occupation, level and trade to preview its lessons.' : 'No languages have been added to your trade yet.'}</p>}
              {enrollment && !packageLoading && packageLanguages.length > 0 && selectedLanguageChapters.length === 0 && <p className="px-3 py-4 text-slate-500">No chapters have been added to this language yet.</p>}
              {enrollment && selectedLanguageChapters.map((chapter) => {
                const publishedPages = packagePages[chapter.id] || [];
                const hasHeadings = publishedPages.some(page => page.headings.length > 0);
                const expanded = hasHeadings && expandedChapter === chapter.id;
                const chapterProgress = progress?.chapters[chapter.id];
                const completed = chapterProgress?.total > 0 && chapterProgress.completed === chapterProgress.total;
                return (
                  <div key={chapter.id} className={`border-b text-[13px] leading-[1.4] font-normal ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                    <button
                      type="button"
                      disabled={publishedPages.length === 0}
                      onClick={() => {
                        if (hasHeadings) setExpandedChapter(expanded ? '' : chapter.id);
                        else selectPublishedPage(publishedPages[0]);
                      }}
                      className={`flex min-h-11 w-full items-baseline gap-2 px-3 py-2 text-left font-bold transition disabled:pointer-events-none md:min-h-9 ${darkMode ? 'text-white hover:bg-slate-800' : 'text-[#082f55] hover:bg-slate-100'}`}
                      aria-expanded={hasHeadings ? expanded : undefined}
                    >
                      <span className="min-w-0 flex-1 wrap-anywhere">{chapter.name}</span>
                      {completed && (
                        <svg className="shrink-0 self-center" width="18" height="18" viewBox="0 0 20 20" role="img" aria-label="Chapter completed">
                          <title>Chapter completed</title>
                          <circle cx="10" cy="10" r="9" fill="#dcfce7" />
                          <path d="m5.5 10 3 3 6-6" fill="none" stroke="#166534" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                      {hasHeadings && <span className="shrink-0" aria-hidden="true">{expanded ? '▾' : '▸'}</span>}
                    </button>
                    {expanded && <div className={darkMode ? 'bg-slate-950' : 'bg-white'}>
                      {publishedPages.flatMap(page => page.headings.map(heading => (
                        <button type="button" key={`${page.id}-${heading.index}`} onClick={() => selectPublishedPage(page, heading.index)}
                          aria-current={selectedPackagePage === page.id && heading.index === (pageSelection.headingIndex ?? page.headings[0].index) ? 'location' : undefined}
                          className={`flex w-full items-baseline gap-2 border-t py-2.5 pr-4 text-left ${heading.tag === 'h3' ? 'pl-10' : 'pl-6'} ${darkMode ? 'border-slate-800 text-slate-300 hover:bg-slate-800' : 'border-slate-100 text-slate-700 hover:bg-slate-100'}`}>
                          <span className="shrink-0" aria-hidden="true">›</span>
                          <span className="min-w-0 wrap-anywhere">{heading.text}</span>
                        </button>
                      )))}
                    </div>}
                  </div>
                );
              })}
              {!enrollment && <div>
                <div className="bg-white p-0.5">
                  {[['office', 'Microsoft Office'], ['coding', 'Programming & coding']].map(([category, label]) => <div key={category} className="mb-1 last:mb-0"><p className="px-2 py-1 text-[9px] font-black uppercase tracking-[0.12em] text-slate-400">{label}</p><div className="grid gap-0.5">{ictLearningPaths.filter((course) => course.category === category).map((course) => <button type="button" key={course.id} onClick={() => { setSelectedLearningPath(course.id); setShowMobileSidebar(false); }} aria-pressed={selectedLearningPath === course.id} className="learning-track-button flex items-center gap-2 p-2 text-left">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[11px] font-black text-white ${course.color}`}>{course.badge}</span>
                    <strong className="min-w-0 truncate text-xs">{course.name}</strong>
                  </button>)}</div></div>)}
                </div>
              </div>}
            </nav>

          </aside>
          <article className={`lesson-content min-w-0 flex-1 bg-white text-left text-black lg:overflow-y-auto ${enrollment ? (activePackagePage ? 'published-lesson' : 'p-4 sm:p-6') : 'guest-lesson-content p-0'} ${showEmptyLesson ? 'grid place-items-center' : ''}`} aria-label="Lesson content">
            <div className={enrollment ? undefined : 'lg:grid lg:min-h-full'}>
              {!enrollment && (
                <section className="guest-learning-page grid lg:grid-cols-[1.05fr_0.95fr]">
                  <div className="flex min-w-0 flex-col justify-between bg-[#082f55] p-5 text-white sm:p-7">
                    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_10rem] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_11rem]">
                      <div className="flex min-w-0 flex-col justify-center">
                        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#ffd700]">Practical ICT, Office and programming</p>
                        <h1 className="mt-2 max-w-xl text-xl font-black leading-tight sm:text-2xl xl:text-3xl">Build digital skills and learn to code.</h1>
                        <p className="mt-2 max-w-xl text-xs leading-5 text-blue-100 sm:text-sm">Learn Word, Excel, PowerPoint, web development, JavaScript, React, Python, and C through guided lessons and practical projects.</p>
                      </div>
                      <div className="hidden min-h-full overflow-hidden rounded-2xl border border-white/25 bg-white p-3 shadow-xl shadow-blue-950/30 lg:block">
                        <img src={logo} alt="Global Coding Academy" className="h-full w-full object-contain" />
                      </div>
                    </div>
                    {weeklyBestLearners.length > 0 && <div className="mt-4 max-w-xl"><div className="mb-2 flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.16em] text-[#ffd700]"><span aria-hidden="true">★</span><span>Best learners this week</span></div><div className="flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:thin]">{weeklyBestLearners.map((learner, index) => <figure key={`${learner.profile_image}-${index}`} className="w-16 shrink-0 snap-start text-center"><img src={profileImageUrl(learner.profile_image)} alt={`${learner.full_name} profile`} className="mx-auto h-14 w-14 rounded-full border-2 border-[#ffd700] object-cover shadow-lg" /><figcaption className="mt-1 truncate text-[9px] font-bold text-blue-100">{learner.last_name}</figcaption></figure>)}</div></div>}
                    <div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" onClick={() => setShowEnrollment(true)} className="rounded-lg bg-[#ffd700] px-6 py-3 font-black text-[#082f55] hover:bg-[#f5ca00]">{enrollmentLabel}</button><span className="text-xs font-bold text-blue-100">Beginner-friendly · Learn by doing</span></div>
                  </div>
                  <div className="flex min-w-0 flex-col border-t border-blue-100 lg:border-t-0 lg:border-l bg-white p-5 sm:p-6">
                    <div className="flex items-center gap-3 border-b border-slate-200 pb-4"><span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-lg font-black text-white ${selectedLearningCourse.color}`}>{selectedLearningCourse.badge}</span><div><p className="text-[10px] font-black uppercase tracking-[0.14em] text-blue-600">Selected learning path</p><h2 className="text-xl font-black text-[#082f55]">{selectedLearningCourse.name}</h2></div></div>
                    <div className="mt-4 flex-1"><h3 className="text-xs font-black uppercase tracking-[0.12em] text-slate-500">What you will learn</h3><ul className="mt-3 grid gap-0.5 text-sm font-bold text-slate-700">{selectedLearningCourse.topics.map((topic) => <li key={topic} className="flex items-start gap-2 rounded-md bg-blue-50/70 px-3 py-2"><span className="text-emerald-600">✓</span><span>{topic}</span></li>)}</ul></div>
                    <div className="mt-4 flex items-end gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"><div className="min-w-0 flex-1"><p className="text-[10px] font-black uppercase tracking-[0.12em] text-amber-700">Practice project</p><p className="mt-1 text-sm font-bold leading-5 text-slate-700">{selectedLearningCourse.practice}</p></div><button type="button" onClick={() => setShowEnrollment(true)} className="shrink-0 rounded-lg bg-[#082f55] px-4 py-2.5 text-xs font-black text-white hover:bg-[#0b416f]">Start learning</button></div>
                  </div>
                </section>
              )}
              {enrollment && activePackagePage && (
                <section className="lesson-stage" ref={publishedPageRef}>
                  <div key={activePackagePage.id} className="lesson-paper" style={{ lineHeight: activePackagePage.published_line_spacing ?? activePackagePage.line_spacing ?? 1.5 }}>
                    {(activePackagePage.published_blocks || []).map((block) => {
                      if (block.type === 'rich_text') return <div key={block.id} className="chapter-rich-text" dangerouslySetInnerHTML={{ __html: block.content }} />;
                      const activity = activities.find(item => item.id === block.id);
                      if (!activity) return null;
                      return <PracticeBlock key={block.id} block={activity} languageId={selectedPackageLanguage} pageId={activePackagePage.id} preview={previewId}
                        done={progress?.completed_practices.some(([page, id]) => page === activePackagePage.id && id === block.id)} />;
                    })}
                  </div>
                  <nav className="lesson-page-navigation flex items-center justify-between gap-3" aria-label="Published lesson pagination">
                    <button type="button" disabled={!previousPackagePage} onClick={() => previousPackagePage && selectPublishedPage(previousPackagePage)} className={`rounded-lg border px-4 py-2.5 text-left font-bold ${previousPackagePage ? 'border-[#082f55] bg-[#082f55] text-white hover:bg-[#0b416f]' : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'}`}>← {previousPackagePage ? (previousPackagePage.heading ? `Previous: ${previousPackagePage.heading}` : 'Previous page') : 'Previous'}</button>
                    <button type="button" disabled={!nextPackagePage} onClick={() => nextPackagePage && selectPublishedPage(nextPackagePage)} className={`ml-auto rounded-lg border px-4 py-2.5 text-right font-bold ${nextPackagePage ? 'border-[#082f55] bg-[#082f55] text-white hover:bg-[#0b416f]' : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'}`}>{nextPackagePage ? (nextPackagePage.heading ? `Next: ${nextPackagePage.heading}` : 'Next page') : 'Next'} →</button>
                  </nav>
                </section>
              )}
              {showEmptyLesson && <div role="status" className="text-center text-slate-600">Content not available</div>}
              <div className="sample-lesson-document hidden">
              <p className={`text-[10px] font-black uppercase tracking-[0.16em] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Level {activeLevel.id} · {selectedCurriculumLanguage.name}
              </p>

              {selectedLesson.type === 'overview' && (
                <>
                  <h1 className={`mt-2 text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-950'}`}>{activeLevel.name}</h1>
                  <ul className="mt-6 list-disc space-y-5 pl-5 text-sm font-bold leading-6">
                    <li>
                      Course overview
                      <ul className={`mt-2 list-circle space-y-2 pl-5 font-medium ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        <li>{activeLevel.brief}</li>
                        <li>{activeLevel.result}</li>
                      </ul>
                    </li>
                    <li>
                      Topics
                      <ul className={`mt-2 list-disc space-y-1.5 pl-5 font-medium ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        {activeLevel.concepts.map((concept) => <li key={concept}>{concept}</li>)}
                      </ul>
                    </li>
                    <li>
                      Lesson steps
                      <ol className={`mt-2 list-decimal space-y-1.5 pl-5 font-medium ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        {activeLevel.steps.map((step) => <li key={step}>{step}</li>)}
                      </ol>
                    </li>
                  </ul>
                </>
              )}

              {selectedLesson.type === 'concept' && (
                <>
                  <h1 className={`mt-2 text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-950'}`}>{activeConcept}</h1>
                  <ul className="mt-6 list-disc space-y-4 pl-5 text-sm font-bold leading-6">
                    <li>
                      About this topic
                      <ul className={`mt-2 list-disc space-y-2 pl-5 font-medium ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        <li>This topic is part of {activeLevel.name}.</li>
                        <li>{activeLevel.brief}</li>
                      </ul>
                    </li>
                    <li>
                      Learning goal
                      <ul className={`mt-2 list-disc pl-5 font-medium ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        <li>Understand {activeConcept.toLowerCase()} and use it to complete the Level {activeLevel.id} learning result.</li>
                      </ul>
                    </li>
                  </ul>
                </>
              )}

              {selectedLesson.type === 'step' && (
                <>
                  <h1 className={`mt-2 text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-950'}`}>Step {selectedLesson.index + 1}</h1>
                  <ul className="mt-6 list-disc space-y-4 pl-5 text-sm font-bold leading-6">
                    <li>
                      Task
                      <ul className={`mt-2 list-disc pl-5 font-medium ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        <li>{activeStep}</li>
                      </ul>
                    </li>
                    <li>
                      Expected result
                      <ul className={`mt-2 list-disc pl-5 font-medium ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        <li>{activeLevel.result}</li>
                      </ul>
                    </li>
                  </ul>
                </>
              )}

              <nav className={`lesson-navigation mt-10 flex items-center justify-between gap-3 border-t pt-5 ${darkMode ? 'border-slate-700' : 'border-slate-300'}`} aria-label="Lesson pagination">
                <button
                  type="button"
                  disabled={!previousPage}
                  onClick={() => previousPage && selectLessonItem(previousPage.levelId, previousPage.type, previousPage.index)}
                  className={`rounded border px-4 py-2 ${previousPage ? 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800' : 'cursor-not-allowed border-slate-300 bg-slate-200 text-slate-500 opacity-50'}`}
                >
                  Previous{previousPage ? `: ${previousPage.label}` : ''}
                </button>
                <button
                  type="button"
                  disabled={!nextPage}
                  onClick={() => nextPage && selectLessonItem(nextPage.levelId, nextPage.type, nextPage.index)}
                  className={`rounded border px-4 py-2 text-right ${nextPage ? 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800' : 'cursor-not-allowed border-slate-300 bg-slate-200 text-slate-500 opacity-50'}`}
                >
                  Next{nextPage ? `: ${nextPage.label}` : ''}
                </button>
              </nav>
              </div>
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}
