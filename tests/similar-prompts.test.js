const test = require('node:test');
const assert = require('node:assert/strict');
const { groupPrompts, promptKey, render } = require('../scripts/similar-prompts.js');

const q = (id, prompt) => ({ id, prompt });
const bank = [
  q('barcelona-1', '¿Qué mar baña la costa de Barcelona?'),
  q('madrid-1', '¿Qué río pasa por Madrid?'),
  q('seville-1', '¿Qué río pasa por Sevilla?'),
  q('santiago-2', '¿En qué comunidad autónoma está Santiago de Compostela?'),
  q('english-en-002', 'What is the past of «go»?'),
];

test('the opening of a prompt ignores case, accents and punctuation and keeps four words', () => {
  assert.equal(promptKey('¿Qué RÍO pasa por Sevilla?'), 'que rio pasa por');
  assert.equal(promptKey('¿En qué comunidad autónoma está Santiago?'), 'en que comunidad autonoma');
  assert.equal(promptKey('¿Qué río pasa por Madrid?', 2), 'que rio');
});

test('a prompt shorter than four words is a key of its own', () => {
  assert.equal(promptKey('¿Qué es?'), 'que es');
});

test('questions from different files that open the same way fall in one group', () => {
  const groups = groupPrompts(bank);
  const same = groups.find((group) => group.key === 'que rio pasa por');
  assert.deepEqual(same.questions.map((question) => question.id), ['madrid-1', 'seville-1']);
});

test('the biggest group comes first and the rest in alphabetical order of their opening', () => {
  const groups = groupPrompts(bank);
  assert.deepEqual(groups.map((group) => group.key), [
    'que rio pasa por',
    'en que comunidad autonoma',
    'que mar bana la',
    'what is the past',
  ]);
});

test('without a filter the report holds only the openings shared by two prompts or more', () => {
  const text = render(groupPrompts(bank));
  assert.match(text, /^Prompts that open with the same first 4 words:$/m);
  assert.match(text, /^que rio pasa por \(2\)$/m);
  assert.match(text, /^ {2}madrid-1 {2}¿Qué río pasa por Madrid\?$/m);
  assert.match(text, /^ {2}seville-1 {2}¿Qué río pasa por Sevilla\?$/m);
  assert.doesNotMatch(text, /santiago-2/);
  assert.match(text, /^1 groups share their opening with another prompt\./m);
});

test('when every prompt opens differently the report says so', () => {
  const text = render(groupPrompts([q('madrid-1', '¿Qué río pasa por Madrid?')]));
  assert.match(text, /^ {2}none: no two prompts share their first 4 words\.$/m);
  assert.equal(text.split('\n').length, 2);
});

test('a filter shows the opening of a drafted prompt even when only one question has it', () => {
  const text = render(groupPrompts(bank), '¿Qué mar baña la costa');
  assert.match(text, /^Prompts that open with "que mar bana la":$/m);
  assert.match(text, /^ {2}barcelona-1 {2}¿Qué mar baña la costa de Barcelona\?$/m);
  assert.match(text, /^1 prompt\(s\) already open this way\.$/m);
  assert.doesNotMatch(text, /madrid-1/);
});

test('a filter shorter than the opening still finds the groups that start with it', () => {
  const text = render(groupPrompts(bank), '¿Qué río');
  assert.match(text, /^que rio pasa por \(2\)$/m);
  assert.match(text, /^2 prompt\(s\) already open this way\.$/m);
});

test('a filter that matches no opening says none', () => {
  const text = render(groupPrompts(bank), '¿Cuál es la capital');
  assert.match(text, /^Prompts that open with "cual es la capital":$/m);
  assert.match(text, /^ {2}none$/m);
});
