import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import vm from 'node:vm';
import sharp from 'sharp';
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
test('server accepts current mentor names and variants, rejects incorrect answers, returns only correctness', async () => {
  for (const [id, answer] of [['a7k2', '　ホノピ　'], ['a7k2', 'ＨＯＮＯＰＩ'], ['b3m8', 'ﾔｲﾏﾙ'], ['b3m8', 'YAIMARU'], ['c9p4', 'ＪＲ'], ['c9p4', 'ジュニア']]) {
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

test('mentor answers use their own answer set and normalize written variants', async () => {
  for (const [id, answer] of [['a7k2', '　田中直樹　'], ['a7k2', 'ココリコ田中'], ['b3m8', 'フクシャキン'], ['j6v4', '動物の鳴き真似'], ['c9p4', ' ２５カ国 '], ['c9p4', '25'], ['test1', 'イヌ']]) {
    const response = await POST(request({ id, stage: 'mentor', answer }));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    assert.deepEqual(await response.json(), { correct: true });
  }
  for (const [stage, answer] of [['mentor', 'さくら'], ['mentor', 'カレーです'], ['silhouette', 'カレー']]) {
    assert.deepEqual(await (await POST(request({ id: 'a7k2', stage, answer }))).json(), { correct: false });
  }
  assert.deepEqual(await (await POST(request({ id: 'test1', stage: 'silhouette', answer: 'ＴＥＳＴ' }))).json(), { correct: true });
});

test('missing mentor images use an existing placeholder while prepared images keep their assets', () => {
  const { getMentorImages } = load('src/lib/mentorImages.server.ts');
  const { mentorImages } = load('src/data/mentor-images.generated.ts');
  const { quizzes } = load('src/data/quizzes.server.ts');
  const prepared = getMentorImages('/silhouettes/test1.jpg');
  assert.equal(JSON.stringify(prepared), JSON.stringify(mentorImages['/silhouettes/test1.jpg']));
  const missing = getMentorImages('/silhouettes/not-added.png');
  assert.equal(missing.imagePath, '/image-placeholder.svg');
  assert.equal(missing.thumbnailPath, '/image-placeholder.svg');
  for (const quiz of quizzes) {
    const image = getMentorImages(quiz.imagePath);
    assert.ok(image.thumbnailWidth > 0 && image.thumbnailHeight > 0);
    for (const path of [image.imagePath, image.thumbnailPath]) {
      assert.ok(fs.existsSync('public' + path), `Missing asset for ${quiz.id}: ${path}`);
    }
  }
});

test('original photos match quiz IDs, fit delivery sizes, and preserve their upright aspect ratio', async () => {
  const { getMentorImages, getMentorOriginal } = load('src/lib/mentorImages.server.ts');
  const { quizzes } = load('src/data/quizzes.server.ts');
  const { mentorImages } = load('src/data/mentor-images.generated.ts');
  const files = fs.readdirSync('public/mentororiginal');
  for (const filename of files) {
    const id = filename.split('_')[0];
    const quiz = quizzes.find(quiz => quiz.id === id);
    assert.ok(quiz, `Original photo has no matching quiz: ${filename}`);
    const image = getMentorOriginal(id, quiz.imagePath);
    assert.equal(JSON.stringify(image), JSON.stringify(mentorImages['/mentororiginal/' + filename]));
    assert.notEqual(image.imagePath, getMentorImages(quiz.imagePath).imagePath);
    assert.ok(image.imageWidth <= 828 && image.imageHeight <= 1242);
    assert.ok(image.thumbnailWidth <= 228 && image.thumbnailHeight <= 304);
    const source = await sharp('public/mentororiginal/' + filename).metadata();
    const rotated = source.orientation >= 5 && source.orientation <= 8;
    const ratio = rotated ? source.height / source.width : source.width / source.height;
    for (const [asset, width, height] of [
      [image.imagePath, image.imageWidth, image.imageHeight],
      [image.thumbnailPath, image.thumbnailWidth, image.thumbnailHeight],
    ]) {
      const output = await sharp('public' + asset).metadata();
      assert.equal(output.width, width);
      assert.equal(output.height, height);
      assert.ok(Math.abs(width - height * ratio) <= 1, `Cropped or stretched photo: ${filename}`);
      assert.ok(!output.orientation || output.orientation === 1);
    }
  }
  assert.equal(JSON.stringify(getMentorOriginal('test1', '/silhouettes/test1.jpg')), JSON.stringify(getMentorImages('/silhouettes/test1.jpg')));
});

test('mentor endpoint rejects invalid stage, missing answers, oversized requests and non-JSON', async () => {
  for (const stage of ['unknown', null, 0, {}]) {
    assert.equal((await POST(request({ id: 'a7k2', stage, answer: 'カレー' }))).status, 400);
  }
  for (const answer of ['', '　', null, 1, 'a'.repeat(101)]) {
    assert.equal((await POST(request({ id: 'a7k2', stage: 'mentor', answer }))).status, 400);
  }
  assert.equal((await POST(request({ id: 'zzzz', stage: 'mentor', answer: 'カレー' }))).status, 404);
  assert.equal((await POST(request({ id: 'a7k2', answer: 'x', extra: 'x'.repeat(4096) }))).status, 413);
  assert.equal((await POST(new Request('http://localhost', { method: 'POST', body: 'x' }))).status, 415);
});

test('two-stage progress preserves old silhouette records without completing new quizzes', () => {
  const { parseQuizProgress, addSolved } = load('src/lib/quizProgress.ts');
  const ids = ['a7k2', 'b3m8'];
  const plain = value => JSON.parse(JSON.stringify(value));
  const old = parseQuizProgress('{"solvedQuizzes":["a7k2","a7k2","old"]}', ids);
  assert.deepEqual(plain(old), { solvedQuizzes: ['a7k2'], solvedMentorQuizzes: [] });
  const completed = addSolved(old, 'a7k2', 'mentor', ids);
  assert.deepEqual(plain(completed), { solvedQuizzes: ['a7k2'], solvedMentorQuizzes: ['a7k2'] });
  const next = addSolved(completed, 'b3m8', 'silhouette', ids);
  assert.deepEqual(plain(next), { solvedQuizzes: ['a7k2', 'b3m8'], solvedMentorQuizzes: ['a7k2'] });
  assert.deepEqual(plain(parseQuizProgress(JSON.stringify(next), ids)), plain(next));
  assert.deepEqual(plain(addSolved(next, 'a7k2', 'mentor', ids)), plain(next));
  assert.deepEqual(plain(addSolved(next, 'old', 'mentor', ids)), plain(next));
  assert.deepEqual(plain(parseQuizProgress('{"solvedQuizzes":["a7k2"],"solvedMentorQuizzes":["a7k2","a7k2","b3m8","old"]}', ids)), plain(completed));
  for (const value of ['null', '{}', '{"solvedQuizzes":[],"solvedMentorQuizzes":null}', '{"solvedQuizzes":[],"solvedMentorQuizzes":[2]}']) {
    assert.throws(() => parseQuizProgress(value, ids));
  }
});
