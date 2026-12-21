import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import vm from 'node:vm';
function load(path) {
  const exports = {};
  const source = ts.transpileModule(fs.readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  vm.runInNewContext(source, { exports, Response, require: name => name === 'server-only' ? {} : load('src/' + name.slice(2) + '.ts') });
  return exports;
}
const { normalizeAnswer } = load('src/lib/normalizeAnswer.ts');
const { parseProgress } = load('src/lib/quizProgress.ts');
const { POST } = load('src/app/api/quiz/answer/route.ts');
const request = body => new Request('http://localhost/api/quiz/answer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
test('normalizes kana, fullwidth latin, case and edge whitespace without partial matching', () => {
  assert.equal(normalizeAnswer('　サクラ　'), 'さくら');
  assert.equal(normalizeAnswer(' ＲＩＮ '), 'rin');
  assert.notEqual(normalizeAnswer('さくらです'), 'さくら');
});
test('filters stale IDs, deduplicates and rejects corrupt storage', () => {
  assert.equal(JSON.stringify(parseProgress('{"solvedQuizzes":["a7k2","a7k2","old"]}', ['a7k2'])), '["a7k2"]');
  assert.equal(parseProgress(null, ['a7k2']).length, 0);
  for (const value of ['{', 'null', '{}', '{"solvedQuizzes":[2]}']) assert.throws(() => parseProgress(value, []));
});
test('server accepts all dummy answers and variants, rejects incorrect answers, returns only correctness', async () => {
  for (const [id, answer] of [['a7k2', '　サクラ　'], ['a7k2', 'さくら先生'], ['b3m8', 'ｿﾗ'], ['b3m8', 'そら先生'], ['c9p4', 'ＲＩＮ'], ['c9p4', 'リン']]) {
    const response = await POST(request({ id, answer }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { correct: true });
  }
  assert.deepEqual(await (await POST(request({ id: 'a7k2', answer: 'さくらです' }))).json(), { correct: false });
});
test('server rejects unknown ID, empty or oversized answer, malformed JSON', async () => {
  for (const body of [null, {}, { id: 'a7k2', answer: '　' }, { id: 'a7k2', answer: 'x'.repeat(101) }]) assert.equal((await POST(request(body))).status, 400);
  assert.equal((await POST(request({ id: 'zzzz', answer: 'x' }))).status, 404);
  assert.equal((await POST(new Request('http://localhost', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' }))).status, 400);
});
