function outputStatement(source, language) {
  const patterns = {
    java: /System\.out\.print(?:ln)?\s*\(/,
    python: /\bprint\s*\(/,
    php: /\b(?:echo|print)\b/,
    clang: /\bprintf\s*\(/,
    clangpp: /(?:std::)?cout\s*<</,
    quickjs: /(?:console\.log|\.textContent\s*=)/,
    nodejs: /console\.log\s*\(/,
    typescript: /console\.log\s*\(/,
    sql: /\bSELECT\b/i,
  };
  return patterns[language]?.test(source) || false;
}

function checkSql(text, source) {
  if (text.includes('one select statement')) return /^\s*SELECT\b/im.test(source);
  if (text.includes('return the text')) return /\bSELECT\b[\s\S]*hello[\s,]*learner/i.test(source);
  if (text.includes('select two named columns')) return /\bSELECT\s+(?!\*)[^;]+,[^;]+\bFROM\b/i.test(source);
  if (text.includes('select a named column')) return /\bSELECT\s+(?!\*)[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?\s+FROM\b/i.test(source);
  if (text.includes('from clause')) return /\bFROM\s+[A-Za-z_][\w.]*/i.test(source);
  if (text.includes('semicolon')) return /;\s*(?:--[^\n]*)?$/m.test(source.trim());
  if (text.includes('where condition')) return /\bWHERE\b[\s\S]+/i.test(source);
  if (text.includes('compare a numeric value')) return /(?:=|<>|!=|<=|>=|<|>)\s*\d+/i.test(source);
  if (text.includes('sort with order by')) return /\bORDER\s+BY\b/i.test(source);
  if (text.includes('two conditions')) return /\bWHERE\b[\s\S]+\b(?:AND|OR)\b[\s\S]+/i.test(source);
  if (text.includes('combine them with and or or')) return /\b(?:AND|OR)\b/i.test(source);
  if (text.includes('insert statement')) return /\bINSERT\s+INTO\b/i.test(source);
  if (text.includes('target columns')) return /\bINSERT\s+INTO\s+\w+\s*\([^)]*,[^)]*\)/i.test(source);
  if (text.includes('matching values')) return /\bVALUES\s*\([^)]*,[^)]*\)/i.test(source);
  if (text.includes('aggregate function')) return /\b(?:COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(source);
  if (text.includes('result an alias')) return /\bAS\s+[A-Za-z_]\w*/i.test(source);
  if (text.includes('like with a wildcard')) return /\bLIKE\s+['"][^'"]*[%_][^'"]*['"]/i.test(source);
  if (text.includes('between or in')) return /\b(?:BETWEEN\b[\s\S]+\bAND|IN\s*\()/i.test(source);
  if (text.includes('inner join')) return /\bINNER\s+JOIN\b/i.test(source);
  if (text.includes('on condition')) return /\bON\s+[\w.]+\s*=\s*[\w.]+/i.test(source);
  if (text.includes('columns from both tables')) return /\bSELECT\b[\s\S]*\w+\.\w+[\s\S]*,?[\s\S]*\w+\.\w+/i.test(source);
  if (text.includes('group by')) return /\bGROUP\s+BY\b/i.test(source);
  if (text.includes('having')) return /\bHAVING\b/i.test(source);
  if (text.includes('aggregate result')) return /\b(?:COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(source);
  if (text.includes('subquery')) return /\(\s*SELECT\b[\s\S]+\)/i.test(source);
  if (text.includes('exists or in')) return /\b(?:EXISTS|IN)\s*\(/i.test(source);
  if (text.includes('create a table')) return /\bCREATE\s+TABLE\b/i.test(source);
  if (text.includes('primary key')) return /\bPRIMARY\s+KEY\b/i.test(source);
  if (text.includes('not null or check')) return /\bNOT\s+NULL\b|\bCHECK\s*\(/i.test(source);
  if (text.includes('create a view or index')) return /\bCREATE\s+(?:VIEW|INDEX)\b/i.test(source);
  if (text.includes('meaningful name')) return /\bCREATE\s+(?:VIEW|INDEX)\s+[A-Za-z_]\w*/i.test(source);
  return null;
}

function checkCode(text, source, language) {
  if (text.includes('use valid typescript syntax')) return language === 'typescript' && source.trim().length > 0;
  if (text.includes('declare a typed string')) return /\b(?:const|let)\s+\w+\s*:\s*string\b/.test(source);
  if (text.includes('add an explicit type annotation')) return /\b(?:const|let)\s+\w+\s*:\s*[A-Za-z_$][\w$]*(?:<[^;=]+>|\[\])?/.test(source);
  if (text.includes('create a boolean variable')) return /\b(?:const|let)\s+\w+\s*:\s*boolean\b/.test(source);
  if (text.includes('use an inferred variable')) return /\b(?:const|let)\s+\w+\s*=\s*(?:['"`]|\d|true\b|false\b)/.test(source);
  if (text.includes('create a typed array')) return /:\s*(?:[A-Za-z_$][\w$<>]*\[\]|Array\s*<[^>]+>)/.test(source);
  if (text.includes('create a tuple')) return /:\s*\[[^\]]+,[^\]]+\]/.test(source);
  if (text.includes('create an enum')) return /\benum\s+\w+\s*\{/.test(source);
  if (text.includes('create a typed object')) return /\b(?:const|let)\s+\w+\s*:\s*(?:\w+(?:<[^>]+>)?|\{[^}]+\})\s*=\s*\{/.test(source);
  if (text.includes('define a type alias')) return /\btype\s+\w+(?:\s*<[^>]+>)?\s*=/.test(source);
  if (text.includes('define an interface')) return /\binterface\s+\w+(?:\s*<[^>]+>)?\s*\{/.test(source);
  if (text.includes('use a union type')) return /:\s*[^;=\n]+\|[^;=\n]+/.test(source);
  if (text.includes('allow a nullable value')) return /:\s*[^;=\n]+\|\s*(?:null|undefined)\b/.test(source);
  if (text.includes('narrow the value')) return /\btypeof\s+\w+|\w+\s*!==?\s*null|\binstanceof\b|\bin\s+\w+/.test(source);
  if (text.includes('add typed parameters')) return /\bfunction\s+\w+\s*\([^)]*\w+\s*:\s*[^,)]+/.test(source);
  if (text.includes('add a return type')) return /\)\s*:\s*[A-Za-z_$][\w$]*(?:<[^>]+>|\[\])?\s*(?:=>|\{)/.test(source);
  if (text.includes('call the typed function')) {
    const functionName = source.match(/\bfunction\s+(\w+)\s*\(/)?.[1];
    return Boolean(functionName && (source.match(new RegExp(`\\b${functionName}\\s*\\(`, 'g')) || []).length >= 2);
  }
  if (text.includes('create an unknown value')) return /:\s*unknown\b/.test(source);
  if (text.includes('use a type assertion')) return /\bas\s+[A-Za-z_$][\w$]*(?:<[^>]+>|\[\])?|<\w+>\s*\w+/.test(source);
  if (text.includes('add a typed field')) return /\b(?:public|private|protected|readonly)?\s*\w+\s*:\s*[A-Za-z_$][\w$]*(?:<[^>]+>|\[\])?/.test(source);
  if (text.includes('create a generic function')) return /\bfunction\s+\w+\s*<\s*[A-Z]\w*\s*>/.test(source);
  if (text.includes('use a type parameter')) return /<\s*[A-Z]\w*\s*>[\s\S]*:\s*[A-Z]\w*\b/.test(source);
  if (text.includes('use keyof')) return /\bkeyof\s+(?:\w+|\{)/.test(source);
  if (text.includes('use a utility type')) return /\b(?:Partial|Required|Readonly|Pick|Omit|Record|Exclude|Extract)\s*</.test(source);
  if (text.includes('add a type guard')) return /\btypeof\s+\w+|\w+\s+is\s+\w+|\binstanceof\b/.test(source);
  if (text.includes('return a typed promise')) return /:\s*Promise\s*<[^>]+>/.test(source);
  if (text.includes('use valid javascript syntax')) return ['quickjs', 'nodejs'].includes(language) && source.trim().length > 0;
  if (text.includes('print more than one line')) return (source.match(/console\.log\s*\(/g) || []).length >= 2;
  if (text.includes('declare a const variable')) return /\bconst\s+[A-Za-z_$][\w$]*\s*=/.test(source);
  if (text.includes('import a node module')) return /\brequire\s*\(\s*['"](?:node:)?[\w/-]+['"]\s*\)|\bimport\s+.+\s+from\s+['"](?:node:)?[\w/-]+['"]/.test(source);
  if (text.includes('use path.basename')) return /\bpath\.basename\s*\(/.test(source);
  if (text.includes('create a javascript object')) return /\b(?:const|let)\s+\w+\s*=\s*\{[\s\S]*?:[\s\S]*?\}/.test(source);
  if (text.includes('create an async function')) return /\basync\s+(?:function\s+\w+|\([^)]*\)\s*=>)/.test(source);
  if (text.includes('await a promise')) return /\bawait\b[\s\S]*\bPromise\b|\bawait\s+\w+\s*\(/.test(source);
  if (text.includes('schedule a timer')) return /\bsetTimeout\s*\(/.test(source);
  if (text.includes('create an eventemitter')) return /\bnew\s+EventEmitter\s*\(/.test(source);
  if (text.includes('emit and handle an event')) return /\.on\s*\([\s\S]*\.emit\s*\(/.test(source);
  if (text.includes('import the fs module')) return /\brequire\s*\(\s*['"](?:node:)?fs['"]\s*\)|\bfrom\s+['"](?:node:)?fs['"]/.test(source);
  if (text.includes('check a file or directory')) return /\b(?:existsSync|statSync|accessSync)\s*\(/.test(source);
  if (text.includes('import the http module')) return /\brequire\s*\(\s*['"](?:node:)?http['"]\s*\)|\bfrom\s+['"](?:node:)?http['"]/.test(source);
  if (text.includes('create an http server')) return /\bhttp\.createServer\s*\(/.test(source);
  if (text.includes('create a buffer')) return /\bBuffer\.(?:from|alloc)\s*\(/.test(source);
  if (text.includes('convert the buffer to text')) return /\.toString\s*\(/.test(source);
  if (text.includes('read process arguments')) return /\bprocess\.(?:argv|version|versions|platform)\b/.test(source);
  if (text.includes('handle an error')) return /\btry\b[\s\S]*\bcatch\b/.test(source);
  if (text.includes('use array map')) return /\.map\s*\(/.test(source);
  if (text.includes('convert the result to json')) return /\bJSON\.stringify\s*\(/.test(source);
  if (text.includes('hello, learner')) return /hello[\s,]*learner/i.test(source) && outputStatement(source, language);
  if (text.includes('main class')) return /\bclass\s+Main\b/.test(source);
  if (text.includes('main function')) return /\bmain\s*\([^)]*\)\s*\{/.test(source);
  if (text.includes('return zero')) return /\breturn\s+0\s*;/.test(source);
  if (text.includes('php opening tag')) return /^\s*<\?php/.test(source);
  if (text.includes('use valid python syntax')) return language === 'python' && source.trim().length > 0;
  if (text.includes('use printf')) return /\bprintf\s*\(/.test(source);
  if (text.includes('std::cout')) return /std::cout\s*<</.test(source);
  if (text.includes('std::cin')) return /std::cin\s*>>/.test(source);
  if (text.includes('print one line') || text.includes('print text') || text.includes('print a result') || text.includes('print the result') ||
      text.includes('print feedback') || text.includes('print useful feedback') || text.includes('produce repeated output') ||
      text.includes('echo feedback') || text.includes('echo a result') || text.includes('echo its value') ||
      text.includes('echo the result') || text.includes('echo the value') || text.includes('echo the saved value')) return outputStatement(source, language);
  if (text.includes('print a calculated number')) return outputStatement(source, language) && /[+*/%-]/.test(source);
  if (text.includes('print a newline')) return /\\n|PHP_EOL|std::endl/.test(source);
  if (text.includes('useful comment')) return /\/\/|\/\*[\s\S]*?\*\/|(^|\n)\s*#(?!include)/.test(source);
  if (text.includes('semicolons')) return /;/.test(source);
  if (text.includes('declare an int') || text.includes('create a numeric variable')) return /\bint\s+\w+|\w+\s*=\s*\d+/.test(source);
  if (text.includes('declare a double')) return /\bdouble\s+\w+|\w+\s*=\s*\d+\.\d+/.test(source);
  if (text.includes('create a variable') || text.includes('declare a variable')) return /\$\w+\s*=|\b(?:int|double|float|char|bool|String|string|auto)\s+\w+|^\s*\w+\s*=/m.test(source);
  if (text.includes('explicit cast') || text.includes('cast one value')) return /\([A-Za-z_]\w*\)\s*\w+|\b(?:int|float|str|double)\s*\(/.test(source);
  if (text.includes('matching format specifiers')) return /%(?:d|i|f|lf|s|c)/.test(source);
  if (text.includes('create a string') || text.includes('string variable') || text.includes('std::string')) return /\b(?:String|std::string|char\s+\w+\s*\[)|\$\w+\s*=\s*['"]|\w+\s*=\s*['"]/.test(source);
  if (text.includes('arithmetic operator') || text.includes('calculate a number') || text.includes('calculated result')) return /[+*/%-]/.test(source);
  if (text.includes('math operation')) return /Math\.|[+*/%-]/.test(source);
  if (text.includes('string method')) return /\.\w+\s*\(/.test(source);
  if (text.includes('comparison') || text.includes('compare two values')) return /===?|!==?|<=|>=|<|>/.test(source);
  if (text.includes('if condition') || text.includes('if statement')) return /\bif\s*\(/.test(source) || /^\s*if\s+.+:/m.test(source);
  if (text.includes('indent the branch body')) return /^\s{2,}\S+/m.test(source);
  if (text.includes('switch')) return /\bswitch\s*\(/.test(source) || /\bmatch\s*\(/.test(source);
  if (text.includes('for or while loop') || text.includes('write a loop')) return /\b(?:for|while)\s*(?:\(|\w+\s+in\b)/.test(source);
  if (text.includes('update the loop') || text.includes('update its counter')) return /\+\+|--|\+=|-=|\bcount\s*=/.test(source);
  if (text.includes('prevent an endless loop')) return /\b(?:for|while)\b[\s\S]*(?:<|>|range\s*\(|break|\+\+|\+=)/.test(source);
  if (text.includes('array') || text.includes('collection')) return /\[[\s\S]*?\]|\b(?:ArrayList|vector|List|array)\b/i.test(source);
  if (text.includes('dictionary') || text.includes('associative array')) return /\{[\s\S]*?:[\s\S]*?\}|\[[\s\S]*?=>[\s\S]*?\]/.test(source);
  if (text.includes('list value')) return /\[[^\]]+\]/.test(source);
  if (text.includes('read one key') || text.includes('object property')) return /\[['"][^'"]+['"]\]|\.\w+/.test(source);
  if (text.includes('loop through') || text.includes('process more than one') || text.includes('print each')) return /\b(?:for|while)\b/.test(source);
  if (text.includes('define a function') || text.includes('define a static method') || text.includes('define a method')) return /\bfunction\s+\w+|\bdef\s+\w+|\bstatic\s+\w+[<>,[\]\s]*\s+\w+\s*\(|^[\w:<>,[\]\s*&]+\s+\w+\s*\([^;]*\)\s*\{/m.test(source);
  if (text.includes('parameter')) return /\w+\s*\([^)]*\w+[^)]*\)/.test(source);
  if (text.includes('return a value') || text.includes('return and echo')) return /\breturn\b/.test(source);
  if (text.includes('create a class')) return /\bclass\s+\w+/.test(source);
  if (text.includes('create one object')) return /\bnew\s+[A-Z]\w*\s*\(|\b[A-Z]\w*\s*\([^)]*\)/.test(source);
  if (text.includes('constructor') || text.includes('initializer')) return /\bconstructor\s*\(|\b__init__\s*\(|\b[A-Z]\w*\s*\([^)]*\)\s*(?::|\{)/.test(source);
  if (text.includes('two fields')) return /\bstruct\b[\s\S]*\{[\s\S]*;[\s\S]*;[\s\S]*\}/.test(source);
  if (text.includes('private field')) return /\bprivate\s*:|\bprivate\s+\w/.test(source);
  if (text.includes('field')) return /(?:this\.|self\.|\bprivate:|\bprivate\s+)\w*/.test(source);
  if (text.includes('interface or parent class')) return /\binterface\s+\w+|\bclass\s+\w+\s+(?:extends|:)\s*\w+/.test(source);
  if (text.includes('implement or extend')) return /\b(?:implements|extends)\b|\bclass\s+\w+\s*\([^)]*\)/.test(source);
  if (text.includes('required method')) return /\b(?:public|def)\s+\w+/.test(source);
  if (text.includes('try and catch') || text.includes('try and except')) return /\btry\b[\s\S]*\b(?:catch|except)\b/.test(source);
  if (text.includes('catch a specific exception')) return /catch\s*\(\s*[A-Za-z_]\w+/.test(source);
  if (text.includes('catch valueerror')) return /except\s+ValueError/.test(source);
  if (text.includes('arraylist')) return /\bArrayList\s*</.test(source);
  if (text.includes('add one item')) return /\.add\s*\(|\.append\s*\(|\.push\s*\(/.test(source);
  if (text.includes('import one module')) return /^\s*(?:import|from)\s+\w+/m.test(source);
  if (text.includes('json text') || text.includes('json_encode')) return /json\.(?:dumps|loads)|json_encode\s*\(/i.test(source);
  if (text.includes('post value')) return /\$_POST\s*\[/.test(source);
  if (text.includes('concatenate output')) return /\becho\b[^;]*\.[^;]*;/.test(source);
  if (text.includes('create a test value')) return /\$\w+\s*=\s*[^;]+;/.test(source);
  if (text.includes('not empty')) return /!==?\s*['"]{2}|!empty\s*\(/.test(source);
  if (text.includes('escape displayed text')) return /htmlspecialchars\s*\(/.test(source);
  if (text.includes('preg_match')) return /preg_match\s*\(/.test(source);
  if (text.includes('start a session')) return /session_start\s*\(/.test(source);
  if (text.includes('session value')) return /\$_SESSION\s*\[/.test(source);
  if (text.includes('declare a constant')) return /\bconst\b|\bfinal\b|#define\b/.test(source);
  if (text.includes('declare an input variable')) return /\b(?:int|double|float|char)\s+\w+\s*;/.test(source);
  if (text.includes('scanf with its address')) return /\bscanf\s*\([^;]*&\s*\w+/.test(source);
  if (text.includes('check the return value')) return /\bscanf\s*\([^;]+\)\s*(?:==|!=|<=|>=|<|>)/.test(source);
  if (text.includes('create a pointer')) return /\*\s*\w+\s*=\s*&\w+/.test(source);
  if (text.includes('store an address')) return /=\s*&\w+/.test(source);
  if (text.includes('dereference')) return /(?:<<|printf\s*\()[\s\S]*\*\w+/.test(source);
  if (text.includes('create a reference')) return /\w+\s*&\s*\w+\s*=/.test(source);
  if (text.includes('create a struct')) return /\bstruct\s+\w+\s*\{/.test(source);
  if (text.includes('enum class')) return /\benum\s+class\s+\w+/.test(source);
  if (text.includes('create an enum')) return /\benum\b/.test(source);
  if (text.includes('open a file')) return /\b(?:fopen|open)\s*\(/.test(source);
  if (text.includes('file pointer')) return /\bFILE\s*\*/.test(source) && /\bif\s*\(/.test(source);
  if (text.includes('close the file')) return /\bfclose\s*\(/.test(source);
  if (text.includes('function template')) return /template\s*<[^>]+>[\s\S]*\w+\s*\(/.test(source);
  if (text.includes('type parameter')) return /template\s*<\s*typename\s+\w+/.test(source);
  if (text.includes('stl container')) return /std::(?:vector|list|map|set|deque)/.test(source);
  return null;
}

export function evaluateCodePractice(source, steps, language, { passed = false } = {}) {
  return steps.map(task => {
    const text = task.trim().toLowerCase();
    let result;
    if (/run (?:the |your )?(?:program|script|query|sql) successfully/.test(text)) result = passed;
    else result = language === 'sql' ? checkSql(text, source) : checkCode(text, source, language);
    const supported = result !== null;
    if (result === null) result = passed && source.trim().length > 0;
    return { task, done: result === true, supported };
  });
}
