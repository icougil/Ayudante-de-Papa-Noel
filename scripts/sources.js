// Prints, question by question, the curriculum block it applies and the page where its fact can be
// checked, so the bank can be audited without opening the JSON files.
const SUBJECTS = [
  'geography', 'history', 'sports', 'culture', 'maths', 'science', 'language', 'english',
  'catalan', 'citizenship'
];

// One row per question, grouped by subject in the order of the bank and sorted by id inside it.
function listSources(questions, subjects = SUBJECTS) {
  const rows = [];
  for (const subject of subjects) {
    const ofSubject = questions.filter((q) => q.subject === subject);
    for (const q of ofSubject.sort((a, b) => a.id.localeCompare(b.id))) {
      rows.push({
        id: q.id,
        subject,
        area: q.curriculum && q.curriculum.area,
        block: q.curriculum && q.curriculum.block,
        prompt: q.prompt,
        references: q.references || [],
      });
    }
  }
  return rows;
}

function render(rows) {
  const lines = [];
  let current = null;
  for (const row of rows) {
    if (row.subject !== current) {
      current = row.subject;
      const count = rows.filter((r) => r.subject === current).length;
      lines.push(`${current} (${count})`);
    }
    lines.push(`  ${row.id}  ${row.prompt}`);
    lines.push(`    ${row.area}/${row.block}  ${row.references.join(' ')}`);
  }
  return lines.join('\n');
}

function main() {
  const APN = require('../js/data-level-1.js');
  require('../js/questions.js');
  const rows = listSources(APN.QUESTIONS, APN.SUBJECTS);
  console.log(render(rows));
  console.log('');
  console.log(`${rows.length} questions. Each one applies a cicle superior block; the page is where its fact can be checked.`);
}

if (require.main === module) main();

module.exports = { listSources, render, SUBJECTS };
