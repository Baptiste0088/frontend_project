const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

export function htmlPracticeStarter() {
  return '';
}

export function htmlPracticeHint(task = '') {
  const text = task.trim().toLowerCase();
  if (text.includes('complete html document')) return '<!doctype html>  <html> … </html>';
  if (text.includes('language to english') || text.includes('lang="en"')) return '<html lang="…">';
  if (text.includes('page title')) return '<title>…</title>';
  if (text.includes('heading') && text.includes('paragraph')) return '<h1>…</h1>  <p>…</p>';
  if (text.includes('head and body')) return '<head>…</head>  <body>…</body>';
  if (text.includes('charset and viewport')) return '<meta charset="…">  <meta name="viewport" content="…">';
  if (text.includes('main element')) return '<body> <main>…</main> </body>';
  if (text.includes('indent nested')) return '<parent>\n  <child>…</child>\n</parent>';
  if (text.includes('article element')) return '<article>…</article>';
  if (text.includes('h2 inside')) return '<article> <h2>…</h2> </article>';
  if (text.includes('strong phrase')) return '<p>… <strong>…</strong></p>';
  if (text.includes('closing tag')) return '<element>…</element>';
  if (text.includes('title attribute')) return '<p title="…">…</p>';
  if (text.includes('courses.html')) return '<a href="courses.html">…</a>';
  if (text.includes('descriptive link')) return '<a href="…">Describe the destination</a>';
  if (text.includes('one h1')) return '<h1>…</h1>';
  if (text.includes('two h2')) return '<h2>…</h2>  <h2>…</h2>';
  if (text.includes('paragraph under each')) return '<h2>…</h2>  <p>…</p>';
  if (text.includes('heading levels')) return 'h1 → h2 → h3';
  if (text.includes('strong')) return '<strong>…</strong>';
  if (text.includes('kbd')) return '<kbd>…</kbd>';
  if (text.includes('filename using code')) return '<code>…</code>';
  if (text.includes('mark')) return '<mark>…</mark>';
  if (text.includes('description meta')) return '<meta name="description" content="…">';
  if (text.includes('developer comment')) return '<!-- Explain this section -->';
  if (text.includes('private data')) return 'Comments must not contain passwords, tokens, or secret keys.';
  if (text.includes('dark blue')) return 'style="color: darkblue"';
  if (text.includes('light background')) return 'style="background: light…"';
  if (text.includes('padding')) return 'padding: …px;';
  if (text.includes('text color to white')) return 'Use color: #ffffff;';
  if (text.includes('background color to dark teal')) return 'Use background-color: #155e75;';
  if (text.includes('both colors in the same css rule')) return 'Place both required color declarations between the same { } braces.';
  if (text.includes('readable')) return 'Use a light text color on a dark background.';
  if (text.includes('notice class')) return '.notice { … }  class="notice"';
  if (text.includes('two paragraphs')) return '<p class="…">…</p> × 2';
  if (text.includes('border')) return 'border: …;  padding: …;';
  if (text.includes('styles.css')) return '<link rel="stylesheet" href="styles.css">';
  if (text.includes('nav element')) return '<nav>…</nav>';
  if (text.includes('home and courses')) return '<a href="…">Home</a>  <a href="…">Courses</a>';
  if (text.includes('fragment link')) return '<a href="#…">…</a>';
  if (text.includes('matching id')) return 'href="#topic"  ↔  id="topic"';
  if (text.includes('images folder')) return '<img src="images/…">';
  if (text.includes('image width')) return '<img width="…" height="…">';
  if (text.includes('alt text')) return '<img alt="Describe the image">';
  if (text.includes('figure caption')) return '<figure> … <figcaption>…</figcaption></figure>';
  if (text.includes('two-column')) return '<tr><th>…</th><td>…</td></tr>';
  if (text.includes('caption')) return '<table><caption>…</caption>…</table>';
  if (text.includes('scope')) return '<th scope="col">…</th>';
  if (text.includes('three data rows')) return '<tbody><tr>…</tr> × 3</tbody>';
  if (text.includes('unordered')) return '<ul><li>…</li></ul>';
  if (text.includes('ordered')) return '<ol><li>…</li></ol>';
  if (text.includes('nest two files')) return '<li>… <ul><li>…</li><li>…</li></ul></li>';
  if (text.includes('use li')) return '<ul> <li>…</li> </ul>';
  if (text.includes('course-card')) return '<div class="course-card">…</div> × 2';
  if (text.includes('heading and paragraph in each')) return '<div> <h2>…</h2><p>…</p> </div>';
  if (text.includes('duration in span')) return '<span>…</span>';
  if (text.includes('same class')) return 'class="shared-name" on both elements';
  if (text.includes('class panel')) return '<section class="panel">…</section> × 2';
  if (text.includes('unique id')) return 'id="first"  id="second"';
  if (text.includes('label and input')) return '<label>…</label>  <input>';
  if (text.includes('match label')) return 'for="control-id"  ↔  id="control-id"';
  if (text.includes('type button')) return '<button type="button">…</button>';
  if (text.includes('details')) return '<details><summary>…</summary>…</details>';
  if (text.includes('dialog')) return '<dialog><h2>…</h2></dialog>';
  if (text.includes('clear label')) return '<button>Action name</button>';
  if (text.includes('map.html')) return '<iframe src="map.html" …></iframe>';
  if (text.includes('descriptive title')) return '<iframe title="Describe the embedded page">';
  if (text.includes('lazy loading')) return 'loading="lazy"';
  if (text.includes('sandbox')) return '<iframe sandbox="…">';
  if (text.includes('header nav main and footer')) return '<header>…</header> <nav>…</nav> <main>…</main> <footer>…</footer>';
  if (text.includes('article inside main')) return '<main><article>…</article></main>';
  if (text.includes('region headings')) return 'Give each major region a meaningful heading.';
  if (text.includes('label the navigation') || text.includes('label primary')) return '<nav aria-label="…">';
  if (text.includes('viewport')) return '<meta name="viewport" content="width=device-width, …">';
  if (text.includes('centered container')) return 'width: min(…);  margin-inline: auto;';
  if (text.includes('images scale')) return 'max-width: 100%;  height: auto;';
  if (text.includes('phone width')) return 'Use viewport metadata and flexible or responsive CSS.';
  if (text.includes('utf-8')) return '<meta charset="utf-8">';
  if (text.includes('h2 tag as text')) return '&lt;h2&gt;…&lt;/h2&gt;';
  if (text.includes('number and unit')) return '25&nbsp;000 …';
  if (text.includes('copyright')) return '&copy;';
  if (text.includes('registration form')) return '<form>…</form>';
  if (text.includes('name and email')) return '<label for="…">…</label>  <input type="email" id="…">';
  if (text.includes('method post')) return '<form method="post">';
  if (text.includes('submit button')) return '<button type="submit">…</button>';
  if (text.includes('number date and password')) return 'type="number"  type="date"  type="password"';
  if (text.includes('age range')) return 'min="…"  max="…"';
  if (text.includes('eight password')) return 'minlength="8"';
  if (text.includes('visible instructions')) return 'Add a visible label for every control.';
  if (text.includes('video controls')) return '<video controls>…</video>';
  if (text.includes('captions track')) return '<track kind="captions" src="…">';
  if (text.includes('svg badge')) return '<svg> <rect …/> <text>…</text> </svg>';
  if (text.includes('svg an accessible')) return '<svg role="img"> <title>…</title> … </svg>';
  if (text.includes('sized canvas')) return '<canvas width="…" height="…">';
  if (text.includes('fallback text')) return '<canvas>Text alternative</canvas>';
  if (text.includes('select it with javascript')) return 'document.querySelector("#…")';
  if (text.includes('colored rectangle')) return 'context.fillStyle = "…";  context.fillRect(…);';
  if (text.includes('skip link')) return '<a href="#main">Skip to …</a>';
  if (text.includes('real button')) return '<button>…</button>';
  if (text.includes('tab and enter')) return 'Use native links, buttons, and form controls.';
  if (text.includes('message and button')) return '<p id="message">…</p>  <button>…</button>';
  if (text.includes('select both elements')) return 'document.querySelector("#…") for each element';
  if (text.includes('click listener')) return 'element.addEventListener("click", …)';
  if (text.includes('message text')) return 'message.textContent = "…"';
  if (text.includes('theme select')) return '<select id="theme">…</select>';
  if (text.includes('read a saved value')) return 'localStorage.getItem("…")';
  if (text.includes('save changes')) return 'localStorage.setItem("…", …) inside a change listener';
  if (text.includes('sensitive')) return 'Never store passwords, tokens, or secret keys.';
  if (text.includes('style block')) return '<style> selector { property: value; } </style>';
  if (text.includes('class selector')) return '.card { … }';
  if (text.includes('id selector')) return '#message { … }';
  if (text.includes('descendant selector')) return '.card p { … }';
  if (text.includes('media query')) return '@media (max-width: …px) { … }';
  if (text.includes('hover rule')) return '.button:hover { … }';
  if (text.includes('display flex')) return 'display: flex;';
  if (text.includes('display grid')) return 'display: grid;';
  if (text.includes('keyframes')) return '@keyframes name { from { … } to { … } }';
  if (text.includes('css variable')) return ':root { --accent: …; }  color: var(--accent);';
  if (text.includes('focus style')) return 'button:focus-visible { outline: …; }';
  if (text.includes('script block')) return '<script> … </script>';
  if (text.includes('const variable')) return 'const name = …;';
  if (text.includes('let variable')) return 'let name = …;';
  if (text.includes('if statement')) return 'if (condition) { … } else { … }';
  if (text.includes('for loop')) return 'for (let index = 0; index < …; index++) { … }';
  if (text.includes('array')) return 'const items = […];';
  if (text.includes('function')) return 'function name(value) { return …; }';
  if (text.includes('object')) return 'const item = { name: … };';
  if (text.includes('date object')) return 'const today = new Date();';
  if (text.includes('math method')) return 'Math.round(…);';
  if (text.includes('try and catch')) return 'try { … } catch (error) { … }';
  if (text.includes('json')) return 'JSON.stringify(…);  JSON.parse(…);';
  if (text.includes('fetch request')) return 'fetch("…").then(…);';
  if (text.includes('async function')) return 'async function load() { const result = await …; }';
  if (text.includes('javascript class')) return 'class Name { constructor() { … } }';
  if (text.includes('set or map')) return 'const values = new Set();  or  new Map();';
  if (text.includes('react root element')) return '<div id="root"></div>';
  if (text.includes('load react and reactdom')) return 'Add React and ReactDOM script sources before your app script.';
  if (text.includes('render a react heading')) return 'Create a React root, then render one heading into it.';
  if (text.includes('load babel for jsx')) return 'Add the Babel standalone script and use type="text/babel".';
  if (text.includes('jsx element')) return 'Store one JSX element such as a heading in a variable.';
  if (text.includes('jsx expression')) return 'Put a JavaScript value between { and } inside JSX.';
  if (text.includes('function component')) return 'Define a capitalized function that returns JSX.';
  if (text.includes('return jsx')) return 'Return an element from the component function.';
  if (text.includes('render the component')) return 'Pass the component to root.render(…).';
  if (text.includes('accept a prop')) return 'Add a props parameter or destructure a named prop.';
  if (text.includes('props children')) return 'Read children from props or destructure it.';
  if (text.includes('pass a prop')) return 'Add a named attribute to your component element.';
  if (text.includes('react usestate')) return 'Create state with React.useState(…).';
  if (text.includes('onclick event')) return 'Add an onClick handler to a JSX button.';
  if (text.includes('update state')) return 'Call the setter returned by useState.';
  if (text.includes('conditional rendering')) return 'Use a ternary or && expression to choose visible JSX.';
  if (text.includes('list with map')) return 'Map an array to JSX elements.';
  if (text.includes('key prop')) return 'Give every mapped element a stable key.';
  if (text.includes('controlled input')) return 'Connect value and onChange to component state.';
  if (text.includes('form submit')) return 'Add an onSubmit handler to the form.';
  if (text.includes('classname')) return 'Use className on a JSX element.';
  if (text.includes('react useeffect')) return 'Call React.useEffect with a callback.';
  if (text.includes('dependency array')) return 'Pass an array as the second useEffect argument.';
  if (text.includes('load vue 3')) return 'Add the Vue 3 global browser script.';
  if (text.includes('create a vue app')) return 'Create the app with Vue.createApp(…).';
  if (text.includes('mount the vue app')) return 'Mount the app to the matching #app element.';
  if (text.includes('vue data property')) return 'Return the required value from data().';
  if (text.includes('v-if directive')) return 'Add v-if="condition" to an element.';
  if (text.includes('v-show directive')) return 'Add v-show="condition" to an element.';
  if (text.includes('v-bind')) return 'Bind the attribute with v-bind: or its : shorthand.';
  if (text.includes('v-for list')) return 'Repeat an element with v-for="item in items".';
  if (text.includes('vue key')) return 'Bind a stable :key on the repeated element.';
  if (text.includes('vue click event')) return 'Add @click or v-on:click to a button.';
  if (text.includes('vue method')) return 'Define the handler inside methods.';
  if (text.includes('v-model')) return 'Connect an input with v-model.';
  if (text.includes('computed property')) return 'Define a value inside computed.';
  if (text.includes('vue watcher')) return 'Add a watch entry for one data property.';
  if (text.includes('register a vue component')) return 'Register the component with app.component(…).';
  if (text.includes('define a vue prop')) return 'Add the prop name to props.';
  if (text.includes('use the vue component')) return 'Place the registered component tag in the template.';
  if (text.includes('vue slot')) return 'Add a <slot> outlet to the component template.';
  if (text.includes('emit a vue event')) return 'Call $emit or emit from the child component.';
  if (text.includes('vue class binding')) return 'Bind class with :class or v-bind:class.';
  if (text.includes('vue style binding')) return 'Bind style with :style or v-bind:style.';
  if (text.includes('composition setup')) return 'Define setup() and return the values used by the template.';
  if (text.includes('vue ref')) return 'Create reactive state with Vue.ref(…).';
  if (text.includes('mounted hook')) return 'Register work with Vue.onMounted(…).';
  if (text.includes('about projects and contact')) return '<section id="about">…</section> …';
  if (text.includes('link navigation to each')) return 'href="#about"  ↔  id="about"';
  if (text.includes('labeled contact form')) return '<section id="contact"><form>… labeled controls …</form></section>';
  if (text.includes('keyboard use and phone')) return 'Use viewport metadata and native keyboard controls.';
  return 'Review the missing requirement and add its HTML structure or attribute.';
}

function balancedTags(source) {
  const clean = source
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  const stack = [];
  const tags = clean.matchAll(/<\/?([a-z][\w-]*)\b[^>]*>/gi);
  for (const match of tags) {
    const tag = match[1].toLowerCase();
    if (match[0].startsWith('</')) {
      if (stack.pop() !== tag) return false;
    } else if (!match[0].endsWith('/>') && !voidTags.has(tag)) stack.push(tag);
  }
  return stack.length === 0;
}

function commentsIn(documentNode) {
  const comments = [];
  const walker = documentNode.createTreeWalker(documentNode, 128);
  while (walker.nextNode()) {
    const text = walker.currentNode.textContent.trim();
    if (text && !/^HTML practice tasks|^TODO\s+\d+:/im.test(text)) comments.push(text);
  }
  return comments;
}

function headingHasParagraph(heading) {
  let node = heading.nextElementSibling;
  while (node && !/^H[1-6]$/.test(node.tagName)) {
    if (node.matches('p') || node.querySelector('p')) return true;
    node = node.nextElementSibling;
  }
  return false;
}

function labelsMatchControls(documentNode) {
  const controls = [...documentNode.querySelectorAll('input:not([type="hidden"]),select,textarea')];
  return controls.length > 0 && controls.every(control => control.closest('label') || (control.id && documentNode.querySelector(`label[for="${CSS.escape(control.id)}"]`)));
}

function matchingFragmentLinks(documentNode, ids = []) {
  return ids.every(id => documentNode.querySelector(`a[href="#${CSS.escape(id)}"]`) && documentNode.getElementById(id));
}

function styleSource(documentNode) {
  const sheets = [...documentNode.querySelectorAll('style')].map(style => style.textContent).join('\n');
  const inline = [...documentNode.querySelectorAll('[style]')].map(element => element.getAttribute('style')).join('\n');
  return `${sheets}\n${inline}`;
}

function propertyValues(css, property) {
  const pattern = new RegExp(`${property}\\s*:\\s*([^;}]+)`, 'gi');
  return [...css.matchAll(pattern)].map(match => match[1].trim());
}

function declarationValues(css, property) {
  const pattern = new RegExp(`(?:^|[;{])\\s*${property}\\s*:\\s*([^;}]+)`, 'gi');
  return [...css.matchAll(pattern)].map(match => match[1].trim());
}

function isColor(value, expected) {
  const actual = rgb(value);
  return actual?.every((part, index) => part === expected[index]) || false;
}

function hasRequiredContrastPair(documentNode, css) {
  const declarationsHavePair = declarations =>
    declarationValues(`{${declarations}`, 'color').some(value => isColor(value, [255, 255, 255])) &&
    declarationValues(`{${declarations}`, 'background(?:-color)?').some(value => isColor(value, [21, 94, 117]));
  const ruleHasPair = [...css.matchAll(/[^{}]+\{([^{}]*)\}/g)].some(match => declarationsHavePair(match[1]));
  const inlineHasPair = [...documentNode.querySelectorAll('[style]')]
    .some(element => declarationsHavePair(element.getAttribute('style') || ''));
  return ruleHasPair || inlineHasPair;
}

function rgb(value) {
  const normalized = value.trim().toLowerCase();
  if (['blue', 'navy', 'darkblue', 'midnightblue'].includes(normalized)) return [0, 0, 128];
  const hex = normalized.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const expanded = hex[1].length === 3 ? [...hex[1]].map(char => char + char).join('') : hex[1];
    return [0, 2, 4].map(index => Number.parseInt(expanded.slice(index, index + 2), 16));
  }
  const functional = normalized.match(/^rgba?\(\s*(\d+)\D+(\d+)\D+(\d+)/);
  return functional ? functional.slice(1).map(Number) : null;
}

function isDarkBlue(value) {
  const color = rgb(value);
  return color && color[2] > color[0] * 1.3 && color[2] > color[1] * 1.15 && color.reduce((sum, part) => sum + part, 0) / 3 < 170;
}

function isLight(value) {
  if (/\b(?:white|ivory|beige|light\w*)\b/i.test(value)) return true;
  const color = rgb(value);
  return color && color.reduce((sum, part) => sum + part, 0) / 3 > 190;
}

function hasCompleteDocument(source) {
  return /^\s*<!doctype\s+html\b/i.test(source) && /<html\b/i.test(source) && /<head\b/i.test(source) && /<body\b/i.test(source) && balancedTags(source);
}

function selectedExistingElements(documentNode, script) {
  const selectors = [...script.matchAll(/(?:querySelector|getElementById)\(\s*['"]([^'"]+)['"]\s*\)/g)]
    .map(match => match[1]);
  return selectors.map(selector => {
    try { return selector.startsWith('#') || selector.includes('.') || selector.includes('[') ? documentNode.querySelector(selector) : documentNode.getElementById(selector) || documentNode.querySelector(selector); }
    catch { return null; }
  }).filter(Boolean);
}

function checkTask(task, info) {
  const text = task.trim().toLowerCase();
  const { documentNode: doc, source, css, script, comments } = info;
  const count = selector => doc.querySelectorAll(selector).length;
  const exists = selector => Boolean(doc.querySelector(selector));
  const links = [...doc.querySelectorAll('a[href]')];
  const buttons = [...doc.querySelectorAll('button')];
  const scriptSources = [...doc.querySelectorAll('script[src]')].map(node => node.getAttribute('src') || '');

  if (text.includes('react root element')) return exists('#root');
  if (text.includes('load react and reactdom')) return scriptSources.some(src => /react(?:\.development|\.production(?:\.min)?)?\.js|react@/i.test(src)) && scriptSources.some(src => /react-dom|reactdom/i.test(src));
  if (text.includes('render a react heading')) return /(?:ReactDOM\.)?createRoot\s*\(/.test(script) && /\.render\s*\([\s\S]*(?:createElement\s*\(\s*['"]h[1-6]['"]|<h[1-6]\b)/i.test(script);
  if (text.includes('load babel for jsx')) return scriptSources.some(src => /babel/i.test(src)) && exists('script[type="text/babel"]');
  if (text.includes('jsx element')) return /<[A-Za-z][\w.]*\b[^>]*>/.test(script);
  if (text.includes('jsx expression')) return /<[A-Za-z][^>]*>[\s\S]*\{[^{}]+\}[\s\S]*<\//.test(script);
  if (text.includes('function component')) return /\bfunction\s+[A-Z]\w*\s*\(|\b(?:const|let)\s+[A-Z]\w*\s*=\s*(?:\([^)]*\)|\w+)\s*=>/.test(script);
  if (text.includes('return jsx')) return /\breturn\s*\(?\s*<[A-Za-z]/.test(script);
  if (text.includes('render the component')) return /\.render\s*\(\s*<[A-Z]\w*\b|createElement\s*\(\s*[A-Z]\w*/.test(script);
  if (text.includes('accept a prop')) return /\bfunction\s+[A-Z]\w*\s*\(\s*(?:props|\{[^}]+\})\s*\)|\b[A-Z]\w*\s*=\s*\(\s*(?:props|\{[^}]+\})\s*\)\s*=>/.test(script);
  if (text.includes('props children')) return /\bprops\.children\b|\{[^}]*\bchildren\b[^}]*\}/.test(script);
  if (text.includes('pass a prop')) return /<[A-Z]\w*\s+[^>]*\b[a-zA-Z]\w*\s*=/.test(script);
  if (text.includes('react usestate')) return /\b(?:React\.)?useState\s*\(/.test(script);
  if (text.includes('onclick event')) return /\bonClick\s*=\s*\{/.test(script);
  if (text.includes('update state')) return /\bconst\s*\[[^,]+,\s*([A-Za-z_$][\w$]*)\s*\]\s*=\s*(?:React\.)?useState\s*\([\s\S]*\bset[A-Z]\w*\s*\(/.test(script);
  if (text.includes('conditional rendering')) return /\{[^{}]*(?:\?[^:]+:|&&)[^{}]*\}/.test(script);
  if (text.includes('list with map')) return /\.map\s*\([^)]*=>\s*\(?\s*</.test(script);
  if (text.includes('key prop')) return /\bkey\s*=\s*\{/.test(script);
  if (text.includes('controlled input')) return /<input\b[^>]*\bvalue\s*=\s*\{[^}]+\}[^>]*\bonChange\s*=|<input\b[^>]*\bonChange\s*=[^>]*\bvalue\s*=/i.test(script);
  if (text.includes('form submit')) return /<form\b[^>]*\bonSubmit\s*=\s*\{/i.test(script);
  if (text.includes('classname')) return /\bclassName\s*=/.test(script);
  if (text.includes('react useeffect')) return /\b(?:React\.)?useEffect\s*\(/.test(script);
  if (text.includes('dependency array')) return /\b(?:React\.)?useEffect\s*\([\s\S]*?,\s*\[[^\]]*\]\s*\)/.test(script);
  if (text.includes('load vue 3')) return scriptSources.some(src => /vue@3|vue\.global(?:\.prod)?\.js/i.test(src));
  if (text.includes('create a vue app')) return /\bVue\.createApp\s*\(/.test(script);
  if (text.includes('mount the vue app')) return exists('#app') && /\.mount\s*\(\s*['"]#app['"]\s*\)/.test(script);
  if (text.includes('vue data property')) return /\bdata\s*\(\s*\)\s*\{[\s\S]*?return\s*\{[\s\S]*?\}/.test(script);
  if (text.includes('v-if directive')) return /\bv-if\s*=\s*['"][^'"]+['"]/.test(source);
  if (text.includes('v-show directive')) return /\bv-show\s*=\s*['"][^'"]+['"]/.test(source);
  if (text.includes('v-bind')) return /\b(?:v-bind:|:)[\w-]+\s*=\s*['"][^'"]+['"]/.test(source);
  if (text.includes('v-for list')) return /\bv-for\s*=\s*['"][^'"]+\s+(?:in|of)\s+[^'"]+['"]/.test(source);
  if (text.includes('vue key')) return /(?:v-bind:|:)key\s*=\s*['"][^'"]+['"]/.test(source);
  if (text.includes('vue click event')) return /(?:@click|v-on:click)\s*=\s*['"][^'"]+['"]/.test(source);
  if (text.includes('vue method')) return /\bmethods\s*:\s*\{[\s\S]*?\w+\s*\([^)]*\)\s*\{/.test(script);
  if (text.includes('v-model')) return /\bv-model(?:\.[\w-]+)?\s*=\s*['"][^'"]+['"]/.test(source);
  if (text.includes('computed property')) return /\bcomputed\s*:\s*\{[\s\S]*?\w+\s*\([^)]*\)\s*\{/.test(script);
  if (text.includes('vue watcher')) return /\bwatch\s*:\s*\{[\s\S]*?\w+\s*\([^)]*\)\s*\{/.test(script);
  if (text.includes('register a vue component')) return /\.component\s*\(\s*['"][\w-]+['"]\s*,/.test(script);
  if (text.includes('define a vue prop')) return /\bprops\s*:\s*(?:\[[^\]]+\]|\{[^}]+\})/.test(script);
  if (text.includes('use the vue component')) return /<[a-z][\w]*-[\w-]+\b/i.test(source);
  if (text.includes('vue slot')) return /<slot\b/i.test(source);
  if (text.includes('emit a vue event')) return /\$emit\s*\(|\bemit\s*\(/.test(source);
  if (text.includes('vue class binding')) return /(?:v-bind:class|:class)\s*=/.test(source);
  if (text.includes('vue style binding')) return /(?:v-bind:style|:style)\s*=/.test(source);
  if (text.includes('composition setup')) return /\bsetup\s*\(\s*\)\s*\{/.test(script);
  if (text.includes('vue ref')) return /\bVue\.ref\s*\(/.test(script);
  if (text.includes('mounted hook')) return /\bVue\.onMounted\s*\(/.test(script);

  if (text.includes('style block')) return exists('style') && css.trim().length > 0;
  if (text.includes('class selector')) return /\.[a-z_-][\w-]*\s*\{/i.test(css);
  if (text.includes('id selector')) return /#[a-z_-][\w-]*\s*\{/i.test(css);
  if (text.includes('descendant selector')) return /[^,{]+\s+[^,{]+\s*\{/i.test(css);
  if (text.includes('text color to white')) return declarationValues(css, 'color').some(value => isColor(value, [255, 255, 255]));
  if (text.includes('background color to dark teal')) return declarationValues(css, 'background(?:-color)?').some(value => isColor(value, [21, 94, 117]));
  if (text.includes('both colors in the same css rule')) return hasRequiredContrastPair(doc, css);
  if (text.includes('background color')) return /background(?:-color)?\s*:/i.test(css);
  if (text.includes('text color')) return /(?:^|[;{])\s*color\s*:/i.test(css);
  if (text.includes('margin and padding')) return /margin(?:-[a-z]+)?\s*:/i.test(css) && /padding(?:-[a-z]+)?\s*:/i.test(css);
  if (text.includes('width and height')) return /width\s*:/i.test(css) && /height\s*:/i.test(css);
  if (text.includes('font family and size')) return /font-family\s*:/i.test(css) && /font-size\s*:/i.test(css);
  if (text.includes('display flex')) return /display\s*:\s*flex/i.test(css);
  if (text.includes('display grid')) return /display\s*:\s*grid/i.test(css);
  if (text.includes('position and z-index')) return /position\s*:/i.test(css) && /z-index\s*:/i.test(css);
  if (text.includes('overflow rule')) return /overflow(?:-[xy])?\s*:/i.test(css);
  if (text.includes('media query')) return /@media\b/i.test(css);
  if (text.includes('hover rule')) return /:hover\b/i.test(css);
  if (text.includes('pseudo-element')) return /::(?:before|after|first-letter|first-line)\b/i.test(css);
  if (text.includes('form control')) return /(?:input|select|textarea)[^{]*\{/i.test(css);
  if (text.includes('button rule')) return /button[^{]*\{/i.test(css);
  if (text.includes('transition')) return /transition(?:-[a-z]+)?\s*:/i.test(css);
  if (text.includes('transform')) return /transform\s*:/i.test(css);
  if (text.includes('keyframes')) return /@keyframes\s+[\w-]+/i.test(css) && /animation(?:-[a-z]+)?\s*:/i.test(css);
  if (text.includes('declare a css variable')) return /--[\w-]+\s*:/i.test(css);
  if (text.includes('use a css variable')) return /var\(\s*--[\w-]+/i.test(css);
  if (text.includes('specific selector')) return /(?:#[\w-]+|\.[\w-]+\s+[a-z][\w-]*)[^{}]*\{/i.test(css);
  if (text.includes('focus style')) return /:focus(?:-visible)?\b/i.test(css) && /outline\s*:/i.test(css);
  if (text.includes('responsive max-width')) return /max-width\s*:/i.test(css);
  if (text.includes('script block')) return exists('script') && script.trim().length > 0;
  if (text.includes('const variable')) return /\bconst\s+[A-Za-z_$][\w$]*\s*=/.test(script);
  if (text.includes('let variable')) return /\blet\s+[A-Za-z_$][\w$]*\s*=/.test(script);
  if (text.includes('arithmetic operator')) return /[+*/%-]/.test(script);
  if (text.includes('comparison operator')) return /===?|!==?|[<>]=?/.test(script);
  if (text.includes('if statement')) return /\bif\s*\(/.test(script);
  if (text.includes('switch statement')) return /\bswitch\s*\(/.test(script);
  if (text.includes('for loop')) return /\bfor\s*\(/.test(script);
  if (text.includes('while loop')) return /\bwhile\s*\(/.test(script);
  if (text.includes('string method')) return /\.(?:toUpperCase|toLowerCase|includes|slice|trim|replace)\s*\(/.test(script);
  if (text.includes('number method')) return /(?:Number\.|\.toFixed\s*\()/.test(script);
  if (text.includes('define a function')) return /\bfunction\s+[A-Za-z_$][\w$]*\s*\(|(?:const|let)\s+[A-Za-z_$][\w$]*\s*=\s*\([^)]*\)\s*=>/.test(script);
  if (text.includes('return a value')) return /\breturn\b/.test(script);
  if (text.includes('create an array')) return /(?:const|let)\s+[A-Za-z_$][\w$]*\s*=\s*\[[\s\S]*?\]/.test(script);
  if (text.includes('array method')) return /\.(?:map|filter|find|forEach|reduce|push|includes)\s*\(/.test(script);
  if (text.includes('create an object')) return /(?:const|let)\s+[A-Za-z_$][\w$]*\s*=\s*\{[\s\S]*?:[\s\S]*?\}/.test(script);
  if (text.includes('object property')) return /\.[A-Za-z_$][\w$]*|\[['"][^'"]+['"]\]/.test(script);
  if (text.includes('date object')) return /new\s+Date\s*\(/.test(script);
  if (text.includes('math method')) return /Math\.[A-Za-z]+\s*\(/.test(script);
  if (text.includes('select an element')) return /(?:querySelector|getElementById)\s*\(/.test(script);
  if (text.includes('change textcontent')) return /\.textContent\s*=/.test(script);
  if (text.includes('read a form value')) return /\.value\b/.test(script) && exists('input,select,textarea');
  if (text.includes('required input')) return exists('input[required],select[required],textarea[required]');
  if (text.includes('try and catch')) return /\btry\s*\{[\s\S]*?\}\s*catch\s*\(/.test(script);
  if (text.includes('console log')) return /console\.log\s*\(/.test(script);
  if (text.includes('json stringify and parse')) return /JSON\.stringify\s*\(/.test(script) && /JSON\.parse\s*\(/.test(script);
  if (text.includes('local storage')) return /localStorage\.(?:getItem|setItem)\s*\(/.test(script);
  if (text.includes('fetch request')) return /\bfetch\s*\(/.test(script);
  if (text.includes('promise')) return /new\s+Promise\s*\(|\.then\s*\(/.test(script);
  if (text.includes('async function')) return /\basync\s+(?:function\s+\w+|\([^)]*\)\s*=>)/.test(script) && /\bawait\b/.test(script);
  if (text.includes('javascript class')) return /\bclass\s+[A-Za-z_$][\w$]*/.test(script);
  if (text.includes('set or map')) return /new\s+(?:Set|Map)\s*\(/.test(script);

  if (text.includes('complete html document')) return hasCompleteDocument(source);
  if (text.includes('page language to english') || text.includes('lang="en"')) return /^en(?:-|$)/i.test(doc.documentElement.getAttribute('lang') || '');
  if (text.includes('add a page title') || text.includes('concise page title')) return Boolean(doc.title.trim()) && doc.title.trim().length <= 70;
  if (text.includes('one heading and one paragraph')) return exists('h1,h2,h3,h4,h5,h6') && exists('p');
  if (text.includes('head and body sections')) return /<head\b/i.test(source) && /<body\b/i.test(source);
  if (text.includes('charset and viewport')) return exists('meta[charset]') && exists('meta[name="viewport"][content]');
  if (text.includes('main element inside body')) return exists('body main');
  if (text.includes('indent nested elements')) return source.split(/\r?\n/).filter(line => /^\s{2,}<[^!]/.test(line)).length >= 2;
  if (text.includes('article element')) return exists('article');
  if (text.includes('h2 inside it')) return exists('article h2');
  if (text.includes('paragraph with a strong phrase')) return [...doc.querySelectorAll('article p strong')].some(node => node.textContent.trim());
  if (text.includes('every closing tag')) return /<[^!][^>]*>/.test(source) && balancedTags(source);
  if (text.includes('title attribute to a paragraph')) return exists('p[title]:not([title=""])');
  if (text.includes('link to courses.html')) return links.some(link => /(?:^|\/)courses\.html(?:$|[?#])/i.test(link.getAttribute('href')));
  if (text.includes('descriptive link text')) return links.some(link => link.textContent.trim().length > 3 && !/^(click here|link|more)$/i.test(link.textContent.trim()));
  if (text.includes('one h1 page title')) return count('h1') === 1 && Boolean(doc.querySelector('h1').textContent.trim());
  if (text.includes('two h2 sections')) return count('h2') >= 2;
  if (text.includes('paragraph under each section')) return count('h2') > 0 && [...doc.querySelectorAll('h2')].every(headingHasParagraph);
  if (text.includes('do not skip heading levels')) {
    const levels = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(node => Number(node.tagName[1]));
    return levels.length > 0 && levels[0] === 1 && levels.every((level, index) => index === 0 || level <= levels[index - 1] + 1);
  }
  if (text.includes('important notice with strong')) return [...doc.querySelectorAll('strong')].some(node => node.textContent.trim());
  if (text.includes('keyboard shortcut using kbd')) return exists('kbd');
  if (text.includes('filename using code')) return exists('code');
  if (text.includes('deadline using mark')) return exists('mark');
  if (text.includes('description meta')) return exists('meta[name="description"][content]:not([content=""])');
  if (text.includes('developer comment')) return comments.length > 0;
  if (text.includes('private data out of comments')) return comments.length > 0 && comments.every(comment => !/(password|secret|token|api\s*key|private\s*key)/i.test(comment));
  if (text.includes('heading dark blue')) return propertyValues(css, 'color').some(isDarkBlue) && exists('h1[style],h2[style],h3[style],style');
  if (text.includes('notice a light background')) return propertyValues(css, '(?:background|background-color)').some(isLight);
  if (text.includes('padding to the notice')) return propertyValues(css, 'padding(?:-[a-z]+)?').some(value => !/^0(?:\D|$)/.test(value));
  if (text.includes('text stays readable') || text.includes('text stay readable')) return propertyValues(css, 'color').length > 0 && propertyValues(css, '(?:background|background-color)').length > 0;
  if (text.includes('reusable notice class')) return /\.notice\b[^{}]*\{/i.test(css) && exists('.notice');
  if (text.includes('two paragraphs')) return count('p.notice') >= 2;
  if (text.includes('border and padding')) return /border(?:-[a-z]+)?\s*:/i.test(css) && /padding(?:-[a-z]+)?\s*:/i.test(css);
  if (text.includes('external styles.css')) return [...doc.querySelectorAll('link[rel~="stylesheet"][href]')].some(link => /(?:^|\/)styles\.css(?:$|[?#])/i.test(link.getAttribute('href')));
  if (text.includes('nav element')) return exists('nav');
  if (text.includes('home and courses links')) return ['home', 'courses'].every(label => links.some(link => link.textContent.toLowerCase().includes(label)));
  if (text.includes('fragment link to contact')) return links.some(link => /^#.+/.test(link.getAttribute('href')) && /contact/i.test(link.getAttribute('href') + link.textContent));
  if (text.includes('target section a matching id')) return links.some(link => { const href = link.getAttribute('href'); return href?.startsWith('#') && doc.getElementById(href.slice(1)); });
  if (text.includes('relative images folder path')) return [...doc.images].some(image => /^images\//i.test(image.getAttribute('src') || ''));
  if (text.includes('image width and height')) return [...doc.images].some(image => Number(image.getAttribute('width')) > 0 && Number(image.getAttribute('height')) > 0);
  if (text.includes('meaningful alt text') || text.includes('useful alt text')) return [...doc.images].some(image => (image.getAttribute('alt') || '').trim().length > 3);
  if (text.includes('figure caption')) return exists('figure figcaption');
  if (text.includes('two-column timetable')) return exists('table') && [...doc.querySelectorAll('table tr')].some(row => row.children.length >= 2);
  if (text.includes('caption')) return exists('table caption') || exists('video track[kind="captions"]');
  if (text.includes('column header cells with scope')) return count('th[scope="col"]') >= 2;
  if (text.includes('three data rows')) return count('tbody tr') >= 3;
  if (text.includes('unordered materials list')) return exists('ul') && count('ul > li') >= 2;
  if (text.includes('ordered three-step process')) return count('ol > li') >= 3;
  if (text.includes('nest two files')) return [...doc.querySelectorAll('li ul,li ol')].some(list => list.querySelectorAll(':scope > li').length >= 2);
  if (text.includes('use li for every item')) return [...doc.querySelectorAll('ul,ol')].some(list => list.children.length > 0) && [...doc.querySelectorAll('ul,ol')].every(list => [...list.children].every(child => child.tagName === 'LI'));
  if (text.includes('two course-card')) return count('div.course-card') >= 2;
  if (text.includes('heading and paragraph in each')) return count('.course-card') >= 2 && [...doc.querySelectorAll('.course-card')].every(card => card.querySelector('h1,h2,h3,h4,h5,h6') && card.querySelector('p'));
  if (text.includes('duration in span')) return count('.course-card') > 0 && [...doc.querySelectorAll('.course-card')].every(card => card.querySelector('span'));
  if (text.includes('reuse the same class')) return count('.course-card') >= 2;
  if (text.includes('two elements with class panel')) return count('.panel') >= 2;
  if (text.includes('each a unique id')) { const ids = [...doc.querySelectorAll('[id]')].map(node => node.id); return ids.length >= 2 && new Set(ids).size === ids.length; }
  if (text.includes('label and input')) return exists('label') && exists('input');
  if (text.includes('match label for')) return labelsMatchControls(doc);
  if (text.includes('button with type button')) return exists('button[type="button"]');
  if (text.includes('details with summary')) return exists('details summary');
  if (text.includes('dialog with heading')) return exists('dialog h1,dialog h2,dialog h3,dialog h4,dialog h5,dialog h6');
  if (text.includes('every button a clear label')) return buttons.length > 0 && buttons.every(button => (button.textContent || button.getAttribute('aria-label') || '').trim().length > 2);
  if (text.includes('map.html page')) return [...doc.querySelectorAll('iframe[src]')].some(frame => /(?:^|\/)map\.html(?:$|[?#])/i.test(frame.getAttribute('src')));
  if (text.includes('descriptive title')) return exists('iframe[title]:not([title=""])');
  if (text.includes('lazy loading')) return exists('iframe[loading="lazy"],img[loading="lazy"]');
  if (text.includes('sandbox attribute')) return exists('iframe[sandbox]');
  if (text.includes('header nav main and footer')) return ['header', 'nav', 'main', 'footer'].every(exists);
  if (text.includes('article inside main')) return exists('main article');
  if (text.includes('clear region headings')) return exists('header h1,header h2') && exists('main h1,main h2,main h3,article h1,article h2,article h3');
  if (text.includes('label the navigation') || text.includes('label primary navigation')) return exists('nav[aria-label]:not([aria-label=""]),nav[aria-labelledby]');
  if (text.includes('viewport metadata')) return exists('meta[name="viewport"][content*="width=device-width"]');
  if (text.includes('flexible centered container')) return /(max-width|width)\s*:\s*(?:min\(|min\b|\d+%)/i.test(css) && /margin(?:-inline)?\s*:\s*(?:[^;]*\s)?auto/i.test(css);
  if (text.includes('images scale within')) return /max-width\s*:\s*100%/i.test(css) && /height\s*:\s*auto/i.test(css);
  if (text.includes('test at phone width')) return exists('meta[name="viewport"][content*="width=device-width"]') && (/max-width\s*:\s*100%/i.test(css) || /@media/i.test(css));
  if (text.includes('character set to utf-8')) return [...doc.querySelectorAll('meta[charset]')].some(meta => meta.getAttribute('charset').toLowerCase() === 'utf-8');
  if (text.includes('h2 tag as text')) return /&lt;h2&gt;[\s\S]*&lt;\/h2&gt;/i.test(source);
  if (text.includes('number and unit together')) return /\d[^<\n]*&nbsp;[^<\n]*(?:[a-z]{2,}|rwf)/i.test(source);
  if (text.includes('copyright symbol')) return /&copy;|©/i.test(source);
  if (text.includes('registration form')) return exists('form');
  if (text.includes('labeled name and email')) return exists('input[type="email"]') && labelsMatchControls(doc) && [...doc.querySelectorAll('input')].some(input => /name/i.test(input.name + input.id));
  if (text.includes('method post')) return exists('form[method="post"]');
  if (text.includes('submit button')) return exists('button[type="submit"],input[type="submit"]');
  if (text.includes('number date and password inputs')) return ['number', 'date', 'password'].every(type => exists(`input[type="${type}"]`));
  if (text.includes('sensible age range')) return [...doc.querySelectorAll('input[type="number"][min][max]')].some(input => Number(input.min) < Number(input.max));
  if (text.includes('eight password characters')) return [...doc.querySelectorAll('input[type="password"][minlength]')].some(input => Number(input.minLength) >= 8);
  if (text.includes('visible instructions')) return labelsMatchControls(doc);
  if (text.includes('video controls')) return exists('video[controls]');
  if (text.includes('captions track')) return exists('video track[kind="captions"][src]');
  if (text.includes('simple svg badge')) return exists('svg rect,svg circle,svg path') && exists('svg text');
  if (text.includes('svg an accessible name')) return [...doc.querySelectorAll('svg')].some(svg => svg.getAttribute('aria-label') || (svg.getAttribute('aria-labelledby') && doc.getElementById(svg.getAttribute('aria-labelledby'))) || svg.querySelector('title'));
  if (text.includes('sized canvas')) return exists('canvas[width][height]') && [...doc.querySelectorAll('canvas')].some(canvas => Number(canvas.getAttribute('width')) > 0 && Number(canvas.getAttribute('height')) > 0);
  if (text.includes('fallback text inside')) return [...doc.querySelectorAll('canvas')].some(canvas => canvas.textContent.trim());
  if (text.includes('select it with javascript')) return selectedExistingElements(doc, script).some(node => node.matches('canvas'));
  if (text.includes('colored rectangle')) return /fillStyle\s*=/.test(script) && /fillRect\s*\(/.test(script);
  if (text.includes('skip link')) return links.some(link => /^#/.test(link.getAttribute('href')) && /skip/i.test(link.textContent));
  if (text.includes('real button')) return exists('button');
  if (text.includes('tab and enter')) return exists('a[href],button,input,select,textarea') && buttons.every(button => !button.hasAttribute('disabled'));
  if (text.includes('message and button')) return exists('#message') && exists('button');
  if (text.includes('select both elements')) return selectedExistingElements(doc, script).length >= 2;
  if (text.includes('click listener')) return /addEventListener\s*\(\s*['"]click['"]/.test(script);
  if (text.includes('message text')) return /(?:message|#[\w-]*message)[\s\S]*\.textContent\s*=/.test(script);
  if (text.includes('theme select')) return exists('select#theme,select[name*="theme" i]');
  if (text.includes('read a saved value')) return /localStorage\.getItem\s*\(/.test(script);
  if (text.includes('save changes to local storage')) return /localStorage\.setItem\s*\(/.test(script) && /addEventListener\s*\(\s*['"]change['"]/.test(script);
  if (text.includes('do not store sensitive')) return /localStorage\.(?:getItem|setItem)\s*\(/.test(script) && !/localStorage\.(?:getItem|setItem)\s*\(\s*['"][^'"]*(?:password|secret|token|key)/i.test(script);
  if (text.includes('about projects and contact sections')) return ['about', 'projects', 'contact'].every(id => exists(`section#${id}`));
  if (text.includes('link navigation to each section')) return matchingFragmentLinks(doc, ['about', 'projects', 'contact']);
  if (text.includes('labeled contact form')) return exists('section#contact form,form#contact,.contact form') && labelsMatchControls(doc);
  if (text.includes('keyboard use and phone width')) return exists('meta[name="viewport"][content*="width=device-width"]') && exists('a[href],button,input,select,textarea');
  return null;
}

export function evaluateHtmlPractice(source, steps) {
  const documentNode = new DOMParser().parseFromString(source, 'text/html');
  const info = {
    documentNode,
    source,
    css: styleSource(documentNode),
    script: [...documentNode.querySelectorAll('script')].map(script => script.textContent).join('\n'),
    comments: commentsIn(documentNode),
  };
  return steps.map(task => {
    const result = checkTask(task, info);
    return { task, done: result === true, supported: result !== null, hint: htmlPracticeHint(task) };
  });
}
