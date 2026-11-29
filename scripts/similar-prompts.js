// Lists the prompts that open with the same words, so a new question does not repeat a template
// already in the bank. Grouping ignores case, accents and the question marks, and looks at the
// first four words; a city and a general question with the same opening land in the same group,
// because the point is to catch a repeat that one subject's file hides.
// Run it with the start of a drafted prompt to see what already opens that way:
// `npm run similar -- "¿Qué río pasa por"`.
const WORDS = 4;

function words(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[¿¡?!.,;:«»"'()]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

// The opening of a prompt as a key: its first words, lowercased and without accents or punctuation.
function promptKey(prompt, count = WORDS) {
  return words(prompt).slice(0, count).join(' ');
}

// One group per opening, the biggest first, each group in the order of the bank.
function groupPrompts(questions, count = WORDS) {
  const groups = new Map();
  for (const question of questions) {
    const key = promptKey(question.prompt, count);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(question);
  }
  return [...groups.entries()]
    .map(([key, ofKey]) => ({ key, questions: ofKey }))
    .sort((a, b) => b.questions.length - a.questions.length || a.key.localeCompare(b.key));
}

// Without a filter, only the openings shared by two prompts or more: those are the ones that
// already repeat a template. With a filter, every opening that starts with it, even if it is alone,
// so a drafted prompt can be read against the one it would copy.
function render(groups, filter = '', count = WORDS) {
  const key = filter ? promptKey(filter, count) : '';
  const shown = filter
    ? groups.filter((group) => group.key.startsWith(key))
    : groups.filter((group) => group.questions.length > 1);

  const lines = [
    filter
      ? `Prompts that open with "${key}":`
      : `Prompts that open with the same first ${count} words:`,
  ];
  if (!shown.length) {
    lines.push(filter ? '  none' : `  none: no two prompts share their first ${count} words.`);
    return lines.join('\n');
  }
  for (const group of shown) {
    lines.push('');
    lines.push(`${group.key} (${group.questions.length})`);
    for (const question of group.questions) {
      lines.push(`  ${question.id}  ${question.prompt}`);
    }
  }
  lines.push('');
  lines.push(
    filter
      ? `${shown.reduce((total, group) => total + group.questions.length, 0)} prompt(s) already open this way.`
      : `${shown.length} groups share their opening with another prompt. To check a draft, run: npm run similar -- "<its first words>"`
  );
  return lines.join('\n');
}

function main() {
  const APN = require('../js/data-level-1.js');
  require('../js/questions.js');
  const filter = process.argv.slice(2).join(' ');
  console.log(render(groupPrompts(APN.QUESTIONS), filter));
}

if (require.main === module) main();

module.exports = { groupPrompts, promptKey, render, words, WORDS };
