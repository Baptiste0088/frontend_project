import { sidebarLessonLabel } from './publishedLessons';

const office = {
  word: { name: 'Microsoft Word', badge: 'W', color: 'bg-blue-700', practice: 'Prepare a job application with a cover letter and CV.' },
  excel: { name: 'Microsoft Excel', badge: 'X', color: 'bg-emerald-700', practice: 'Build a monthly budget that calculates totals and displays a chart.' },
  powerpoint: { name: 'Microsoft PowerPoint', badge: 'P', color: 'bg-orange-600', practice: 'Design and present a five-slide business or school project.' },
};

const coding = {
  html: { badge: '</>', color: 'bg-cyan-700', practice: 'Build a personal portfolio page with a heading, links and an image.' },
  css: { badge: 'CSS', color: 'bg-blue-600', practice: 'Style a portfolio page for phones and computers.' },
  javascript: { badge: 'JS', color: 'bg-amber-600', practice: 'Create and test an interactive quiz application.' },
  'react.js': { badge: 'R', color: 'bg-sky-600', practice: 'Build an interactive learner dashboard with reusable components.' },
  python: { badge: 'Py', color: 'bg-indigo-700', practice: 'Build a marks and attendance calculator.' },
  c: { badge: 'C', color: 'bg-slate-700', practice: 'Create a small command-line management program.' },
};

function officeKey(name) {
  // Some older trade records use alternate spellings of Microsoft.
  return name.toLowerCase().replace(/\s+/g, '').replace(/^(microsoft|microfot|mirosoft|ms)/, '');
}

export function orderLearnerCourses(languages) {
  const groups = new Map(Object.keys(office).map(key => [key, []]));
  const other = [];
  for (const language of languages) {
    const key = officeKey(language.name);
    if (groups.has(key)) groups.get(key).push({ ...language, name: office[key].name });
    else other.push(language);
  }
  return [...Array.from(groups.values()).flat(), ...other];
}

export function guestCourses(languages) {
  const unique = new Map();
  for (const language of orderLearnerCourses(languages)) {
    const name = language.name.trim().replace(/\s+/g, ' ');
    const key = name.toLowerCase();
    // The API prioritizes public courses when several trades teach the same subject.
    if (!name || unique.has(key)) continue;
    const officeInfo = office[officeKey(name)];
    const initials = name.split(' ').map(word => word[0]).join('').slice(0, 2);
    unique.set(key, {
      ...language, name,
      topics: language.topics.map(sidebarLessonLabel),
      category: officeInfo ? 'office' : 'coding',
      badge: (initials.length > 1 ? initials : name.slice(0, 3)).toUpperCase(),
      color: 'bg-[#0b619b]',
      ...(officeInfo || coding[key]),
    });
  }
  return [...unique.values()];
}
