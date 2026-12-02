// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : tools/check-files.mjs
// Purpose : Checks that the source files are COMPLETE and CONSISTENT before
//           anything is run. For every text file in the project (server, client,
//           docs, tools, workflows) it reports, in plain words: an EMPTY file
//           (created but never filled in), a file without the final "End of file"
//           line (the paste was cut off), a footer that names ANOTHER file (code
//           pasted into the wrong file), a header that does not name the file or
//           the project (a warning only). For every JavaScript file it also checks
//           the imports that start with "." : the imported file must exist, and
//           every name imported with { } (or default) must really be exported by
//           it - exactly the "X is not exported by Y" error the build prints, but
//           found in a second and explained. Run it from the project root:
//             node tools/check-files.mjs            everything
//             node tools/check-files.mjs client     one folder
//           Inside server/ or client/ use:  npm run check
//           It exits with code 1 when it finds a problem. It reads files only and
//           never changes anything. .env files are never read.
// =============================================================================
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'storage', 'coverage']);
const TEXT_EXT = new Set(['.js', '.mjs', '.jsx', '.css', '.html', '.md', '.yml', '.yaml', '.ps1']);
const TEXT_NAMES = new Set(['Dockerfile', '.dockerignore', '.gitignore', '.env.example', '.env.production.example']);
const CODE_EXT = new Set(['.js', '.mjs', '.jsx']);

const filters = process.argv.slice(2).map((a) => a.replace(/\\/g, '/').replace(/\/+$/, ''));
const problems = [];
const warnings = [];
let checked = 0;

const relOf = (file) => path.relative(ROOT, file).split(path.sep).join('/');
const wanted = (rel) => filters.length === 0 || filters.some((f) => rel === f || rel.startsWith(`${f}/`));

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

const stripLineComments = (text) =>
  text
    .split(/\r?\n/)
    .filter((line) => !/^\s*\/\//.test(line))
    .join('\n');

function exportsOf(text) {
  const names = new Set();
  for (const m of text.matchAll(/export\s+(?:async\s+)?(?:const|let|var|function\*?|class)\s+([\w$]+)/g)) names.add(m[1]);
  for (const m of text.matchAll(/export\s*\{([^}]*)\}/g)) {
    for (const part of m[1].split(',')) {
      const piece = part.trim();
      if (piece) names.add(piece.split(/\s+as\s+/).pop().trim());
    }
  }
  return { names, hasDefault: /export\s+default\b/.test(text) };
}

function checkFooter(rel, lines) {
  const last = lines[lines.length - 1] ?? '';
  const prev = lines[lines.length - 2] ?? '';
  if (!/End of file/i.test(last)) {
    problems.push(`${rel}: no "End of file" footer - the paste was cut off, or this is not the right content`);
    return;
  }
  const m = prev.match(/File:\s*([^\s>*]+)/);
  if (!m) problems.push(`${rel}: the footer has no "File: <path>" line`);
  else if (m[1] !== rel) problems.push(`${rel}: the footer says "${m[1]}" - this code was pasted into the wrong file`);
}

function checkHeader(rel, lines) {
  const head = lines.slice(0, 40).join('\n');
  if (!head.includes(rel)) warnings.push(`${rel}: the header does not name this file`);
  if (!/Enoclave/.test(head)) warnings.push(`${rel}: the header does not name the project`);
}

function checkImports(file, rel, text) {
  const code = stripLineComments(text);
  const specs = [];
  for (const m of code.matchAll(/import\s+([^'";]+?)\s+from\s+['"]([^'"]+)['"]/g)) specs.push({ clause: m[1], spec: m[2] });
  for (const m of code.matchAll(/import\s+['"]([^'"]+)['"]/g)) specs.push({ clause: null, spec: m[1] });

  for (const { clause, spec } of specs) {
    if (!spec.startsWith('.')) continue;
    const target = path.resolve(path.dirname(file), spec);
    if (!existsSync(target) || statSync(target).isDirectory()) {
      problems.push(`${rel}: imports "${spec}" but that file does not exist`);
      continue;
    }
    if (!clause || !CODE_EXT.has(path.extname(target))) continue;
    const targetText = readFileSync(target, 'utf8');
    if (!targetText.trim()) continue; // already reported as empty
    const { names, hasDefault } = exportsOf(targetText);
    const missing = [];
    if (/^\s*[\w$]+\s*(?:,|$)/.test(clause) && !hasDefault) missing.push('default');
    const named = clause.match(/\{([^}]*)\}/);
    if (named) {
      for (const part of named[1].split(',')) {
        const n = part.trim().split(/\s+as\s+/)[0].trim();
        if (n && !names.has(n)) missing.push(n);
      }
    }
    if (missing.length) {
      problems.push(`${rel}: imports ${missing.join(', ')} from "${spec}" but ${relOf(target)} does not export it (empty, incomplete or wrong file?)`);
    }
  }
}

for (const file of walk(ROOT)) {
  const base = path.basename(file);
  if (!TEXT_EXT.has(path.extname(file)) && !TEXT_NAMES.has(base)) continue;
  const rel = relOf(file);
  if (!wanted(rel)) continue;
  checked += 1;

  const text = readFileSync(file, 'utf8');
  if (!text.trim()) {
    problems.push(`${rel}: the file is EMPTY - paste its code`);
    continue;
  }
  const lines = text.replace(/\s+$/, '').split(/\r?\n/);
  checkFooter(rel, lines);
  checkHeader(rel, lines);
  if (CODE_EXT.has(path.extname(file))) checkImports(file, rel, text);
}

console.log(`Checked ${checked} files.`);
if (warnings.length) {
  console.log('\nWarnings (not blocking):');
  for (const w of warnings) console.log(`  ${w}`);
}
if (problems.length) {
  console.log('\n\x1b[31mPROBLEMS:\x1b[0m');
  for (const p of problems) console.log(`  ${p}`);
  console.log(`\n${problems.length} problem(s). Fix them, then run this again.`);
  process.exit(1);
}
console.log('\n\x1b[32mAll files are complete and every import resolves.\x1b[0m');

// File: tools/check-files.mjs
// End of file