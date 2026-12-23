export const compilers = {
  java: { name: 'Java', compiler: 'openjdk-jdk-21+35' },
  clang: { name: 'C', compiler: 'gcc-13.2.0-c', alternate: 'cg132' },
  clangpp: { name: 'C++', compiler: 'gcc-13.2.0', alternate: 'g132' },
  python: { name: 'Python', compiler: 'cpython-3.12.16' },
  quickjs: { name: 'JavaScript', compiler: 'nodejs-20.17.0' },
  nodejs: { name: 'Node.js', compiler: 'nodejs-20.17.0' },
  typescript: { name: 'TypeScript', compiler: 'typescript-5.6.2' },
  php: { name: 'PHP', compiler: 'php-8.3.12' },
  sql: { name: 'SQL (SQLite)', compiler: 'sqlite-3.46.1' },
};

const busy = 'The compiler is temporarily unavailable. Your code is still here. Try Run code again.';
const capacityError = /^(?:error:\s*)?OCI runtime error:\s*(?:crun|runc):[^\n]*resource temporarily unavailable\.?\s*$/im;

async function post(url, body) {
  let response;
  try {
    response = await fetch(url, {
      method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(body), signal: AbortSignal.timeout(25000),
    });
  } catch { return null; }
  if (!response.ok) return null;
  return response.json().catch(() => null);
}

async function wandbox(language, source, stdin) {
  const body = { compiler: compilers[language].compiler, code: source, stdin, save: false };
  if (language === 'java') {
    body.code = 'class Wandbox { public static void main(String[] args) throws Exception { Main.main(args); } }';
    body.codes = [{ file: 'Main.java', code: source }];
  }
  const result = await post('https://wandbox.org/api/compile.json', body);
  if (!result || (result.status == null && !result.signal)) return null;
  const success = String(result.status) === '0' && !result.signal;
  const stdout = result.program_output || '';
  const diagnostics = [result.compiler_message || result.compiler_error,
    result.program_message || [stdout, result.program_error].filter(Boolean).join('\n')].filter(Boolean).join('\n');
  if (!success && capacityError.test(diagnostics)) return null;
  return { success, stdout, diagnostics };
}

async function compilerExplorer(compiler, source, stdin) {
  const result = await post('https://godbolt.org/api/compiler/' + compiler + '/compile', {
    source, options: { compilerOptions: { executorRequest: true }, filters: { execute: true }, executeParameters: { args: [], stdin } },
  });
  if (!result || typeof result.didExecute !== 'boolean' || !Number.isInteger(result.code)) return null;
  const build = result.buildResult;
  if (!result.didExecute && (!Number.isInteger(build?.code) || build.code === 0)) return null;
  const lines = entries => (entries || []).map(line => line.text).join('\n');
  const stdout = lines(result.stdout);
  const diagnostics = [lines(build?.stderr), stdout, lines(result.stderr)].filter(Boolean).join('\n');
  if (result.truncated) throw new Error('The program produced too much output.');
  return { success: result.didExecute && result.code === 0 && !result.timedOut, stdout, diagnostics };
}

export async function runProgram(language, source, stdin) {
  const result = await wandbox(language, source, stdin);
  if (result) return result;
  const alternate = compilers[language].alternate;
  if (!alternate) await new Promise(resolve => setTimeout(resolve, 750));
  const recovered = alternate ? await compilerExplorer(alternate, source, stdin) : await wandbox(language, source, stdin);
  if (!recovered) throw new Error(busy);
  return recovered;
}
