const test = require('node:test');
const assert = require('node:assert/strict');
const { listSources, render, SUBJECTS } = require('../scripts/sources.js');

const q = (id, subject, extra = {}) => ({
  id,
  subject,
  curriculum: { area: 'medi', block: 'societats-i-territoris' },
  prompt: '¿Pregunta?',
  references: [`https://example.org/${id}`],
  ...extra,
});

test('a question becomes one row with its block and its reference', () => {
  const rows = listSources([q('a-1', 'geography')], SUBJECTS);
  assert.deepEqual(rows, [{
    id: 'a-1',
    subject: 'geography',
    area: 'medi',
    block: 'societats-i-territoris',
    prompt: '¿Pregunta?',
    references: ['https://example.org/a-1'],
  }]);
});

test('the rows come in the order of the bank subjects, sorted by id inside each', () => {
  const rows = listSources([q('b-2', 'history'), q('a-2', 'geography'), q('a-1', 'geography')], SUBJECTS);
  assert.deepEqual(rows.map((row) => row.id), ['a-1', 'a-2', 'b-2']);
});

test('a question with more than one reference keeps them all', () => {
  const rows = listSources([q('a-1', 'geography', { references: ['https://a.example', 'https://b.example'] })], SUBJECTS);
  assert.deepEqual(rows[0].references, ['https://a.example', 'https://b.example']);
});

test('the report groups the questions by subject with a count', () => {
  const text = render(listSources([q('a-1', 'geography'), q('a-2', 'geography')], SUBJECTS));
  assert.match(text, /^geography \(2\)$/m);
  assert.match(text, /^ {2}a-1 {2}¿Pregunta\?$/m);
  assert.match(text, /^ {4}medi\/societats-i-territoris {2}https:\/\/example\.org\/a-1$/m);
});

test('every question of the bank has a block and an https reference', () => {
  const APN = require('../js/data-level-1.js');
  require('../js/questions.js');
  const rows = listSources(APN.QUESTIONS, APN.SUBJECTS);
  assert.equal(rows.length, APN.QUESTIONS.length);
  for (const row of rows) {
    assert.ok(row.area && row.block, `${row.id}: block`);
    assert.ok(row.references.some((r) => r.startsWith('https://')), `${row.id}: reference`);
  }
});
