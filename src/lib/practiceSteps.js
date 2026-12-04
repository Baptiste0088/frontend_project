import { validWordFilename } from './wordInterface';

export function practiceSteps(instructions = '') {
  return instructions.split(/\r?\n/).map(line => line.trim().replace(/^(?:[-*•]|\d+[.)])\s+/, '')).filter(Boolean);
}

const actions = [
  ['open_editor', /^open (?:microsoft word|word|(?:the )?word editor)$/i],
  ['blank_document', /^(?:open|create|choose|start) (?:a |the )?(?:new )?blank (?:word )?document$/i],
  ['title_bar', /^(?:identify|locate|find|click|tap)(?: on)? (?:the )?title bar$/i],
  ['quick_access', /^(?:open|identify|locate|find|click|tap)(?: on)? (?:the )?quick access (?:toolbar(?: menu)?|menu)$/i],
  ['design_tools', /^(?:open|choose|explore|click) (?:layout\s*(?:→|>)\s*colors|colors(?: on (?:the )?layout tab)?|design tools)$/i],
  ['status_bar', /^(?:identify|locate|find|click|tap)(?: on)? (?:the )?status bar$/i],
  ['zoom', /^(?:use|click|tap|locate|find) (?:the )?zoom (?:slider|controls?|percentage)$/i],
];
const tabs = new Set(['home', 'insert', 'layout', 'draw', 'references', 'view']);

// Match an entire instruction. A partially understood instruction is guidance,
// since marking just one clause could credit work the editor never observed.
function checksForStep(text) {
  const line = text.replace(/[.!]$/, '').replace(/[“”]/g, '"').trim();
  const action = actions.find(([, pattern]) => pattern.test(line));
  if (action) return [{ type: 'action', action: action[0] }];
  const ribbon = line.match(/^(?:open|explore|select|click|tap)(?: on)? (?:the )?(.+?) tabs?$/i);
  if (ribbon) {
    const names = ribbon[1].toLowerCase().split(/\s*,\s*(?:and\s+)?|\s+and\s+/);
    if (names.every(name => tabs.has(name))) return names.map(action => ({ type: 'action', action }));
  }
  const save = line.match(/^save(?: (?:the |your )?(?:word )?(?:document|file))? as (?:"([^"]+)"|([^"\s]+))$/i);
  if (save && validWordFilename(save[1] || save[2])) return [{ type: 'save_as', filename: save[1] || save[2] }];
  const typing = line.match(/^(?:type|enter|write) "([^"]{1,300})"(.*)$/i);
  if (!typing || !typing[1].trim()) return [];
  const check = { text: typing[1] };
  const format = typing[2].trim().replace(/^,\s*/, '');
  if (format) {
    for (const part of format.split(/\s*,\s*(?:and\s+)?|\s+and\s+/i)) {
      const value = part.replace(/^(?:in|at)\s+/i, '');
      const size = value.match(/^(\d+(?:\.5)?)\s*(?:pt|points?)$/i);
      if (/^bold$/i.test(value)) check.bold = true;
      else if (size && +size[1] >= 1 && +size[1] <= 1638) check.size = Number(size[1]);
      else if (/^#[0-9a-f]{6}$/i.test(value)) check.color = value.toUpperCase();
      else return [];
    }
  }
  return [check];
}

export function compileWordSteps(instructions) {
  const checks = [];
  const steps = practiceSteps(instructions).map(text => {
    const first = checks.length;
    checks.push(...checksForStep(text));
    return { text, first, end: checks.length };
  });
  return { checks, steps };
}
