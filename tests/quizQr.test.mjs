import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import vm from 'node:vm';

const exports = {};
const source = ts.transpileModule(fs.readFileSync('src/lib/quizQr.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
vm.runInNewContext(source, { exports, URL });
const { getQuizQrPath } = exports;
const origin = 'https://mentor-eye.example';
const ids = ['a7k2', 'test1'];

test('QR codes navigate only to registered quizzes and return a local path', () => {
  for (const value of [
    `${origin}/quiz/a7k2`, `${origin}/quiz/a7k2/`, '/quiz/a7k2',
    `  ${origin}/quiz/a7k2?source=qr#question  `,
  ]) assert.equal(getQuizQrPath(value, origin, ids), '/quiz/a7k2');
  assert.equal(getQuizQrPath('/quiz/test1', origin, ids), '/quiz/test1');
  assert.equal(getQuizQrPath('http://localhost:3000/quiz/test1', 'http://localhost:3000', ids), '/quiz/test1');
});

test('unrelated, unknown, external and executable QR payloads are rejected', () => {
  for (const value of [
    '', 'hello', '/quiz/unknown', '/quiz/a7k2/more', '/', '/api/quiz/answer',
    'https://other.example/quiz/a7k2', '//other.example/quiz/a7k2',
    'http://mentor-eye.example/quiz/a7k2', 'https://mentor-eye.example.evil.test/quiz/a7k2',
    'https://mentor-eye.example@evil.test/quiz/a7k2',
    'https://name:password@mentor-eye.example/quiz/a7k2',
    'javascript:alert(1)', 'data:text/html,test', '/quiz/%61%37%6b%32', 'https://[',
  ]) assert.equal(getQuizQrPath(value, origin, ids), null, value);
});
