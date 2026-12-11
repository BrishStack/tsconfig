import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixtures = path.join(root, 'test/fixtures');
// TSC lets CI run the same tests against other TypeScript versions.
const tsc = process.env.TSC || path.join(root, 'node_modules/.bin/tsc');

/** Run tsc for a fixture; returns { status, output }. */
function compile(fixture, ...args) {
  const result = spawnSync(tsc, ['-p', path.join(fixtures, fixture), ...args], { encoding: 'utf8' });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

before(() => {
  // Each fixture resolves "@brishstack/tsconfig" to this repository, as an installed package would.
  for (const fixture of fs.readdirSync(fixtures)) {
    const link = path.join(fixtures, fixture, 'node_modules/@brishstack/tsconfig');
    fs.rmSync(link, { force: true, recursive: true });
    fs.symlinkSync(root, link, 'dir');
    fs.rmSync(path.join(fixtures, fixture, 'dist'), { force: true, recursive: true });
  }
});

test('the default preset type-checks a TSX app using the @brishstack/js JSX runtime', () => {
  const { status, output } = compile('app');
  assert.equal(status, 0, output);
});

test('the library preset emits ES module JavaScript, declarations and source maps', () => {
  const { status, output } = compile('library');
  assert.equal(status, 0, output);
  const dist = path.join(fixtures, 'library/dist');
  for (const file of ['index.js', 'index.d.ts', 'index.d.ts.map', 'greeting.js', 'greeting.d.ts', 'greeting.js.map']) {
    assert.ok(fs.existsSync(path.join(dist, file)), `${file} is emitted`);
  }
  const index = fs.readFileSync(path.join(dist, 'index.js'), 'utf8');
  assert.match(index, /from ['"]\.\/greeting\.js['"]/, 'relative imports keep their .js extension');
  assert.doesNotMatch(index, /require\(|module\.exports/, 'no CommonJS output');
});

test('JSX compiles to @brishstack/js/jsx-runtime, never React', () => {
  compile('library');
  const greeting = fs.readFileSync(path.join(fixtures, 'library/dist/greeting.js'), 'utf8');
  assert.match(greeting, /from ['"]@brishstack\/js\/jsx-runtime['"]/);
  assert.doesNotMatch(greeting, /react/i);
});

test('the library preset targets ES2022 (class fields and top-level syntax kept)', () => {
  compile('library');
  const greeting = fs.readFileSync(path.join(fixtures, 'library/dist/greeting.js'), 'utf8');
  assert.doesNotMatch(greeting, /\bvar\b/, 'no ES5 down-levelling');
});

test('strict checks are on: unchecked array access is an error', () => {
  const { status, output } = compile('strict');
  assert.notEqual(status, 0, 'compilation must fail');
  assert.match(output, /TS2322/, output);
});

test('the published package contains only the presets, README, license and package.json', () => {
  const result = spawnSync('npm', ['pack', '--dry-run', '--json'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  // npm 10 and 11 print an array of packages; npm 12 prints an object keyed by package name.
  const [pack] = Object.values(JSON.parse(result.stdout));
  const files = pack.files.map((f) => f.path).sort();
  assert.deepEqual(files, ['LICENSE', 'README.md', 'library.json', 'package.json', 'tsconfig.json']);
});
