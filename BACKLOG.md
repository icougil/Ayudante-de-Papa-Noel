# Backlog

Work that is agreed to be worth doing but not started. Each item is taken one at a time: design
it, implement it, delete it from this list. An item holds enough context to be picked up without
the conversation it came from.

Done work is not listed here: its design stays in `docs/specs/`, and the commit history says when
and why it landed.

## Questions

- [ ] **Grow the question bank a lot, across varied topics.** Part 1 is done: the questions live
  in one file per subject (`questions/*.json`), each with a language label, topics, a curriculum
  anchor, difficulty and references, and the bank holds about 100 questions. Part 2 is done (a
  scheduled job that adds 10 questions every 3 days as a pull request; the first batch is merged,
  see `docs/specs/2026-11-24-question-batch-job-design.md`). Still to do: the rest of part 3
  (remembering the player); see `docs/specs/2026-11-18-question-bank-design.md`. Minimums for the
  job: 15 questions in every pool (each of the six cities and each general subject: maths, science,
  language, english, catalan, citizenship), and 3 in every curriculum block (`npm run curriculum`).
  The job does not stop when they are met: it keeps adding to the pools and blocks with the fewest.
  Fill the pools and blocks furthest below first; the skill has the balance rules. Every city now
  has all four subjects; keep adding difficulty 2 and 3, which city pools still have few of.
- [ ] **Get questions from an external source instead of writing them by hand.** Part 1 is done
  (subject files, labels, about 100 questions written from the reading list in the spec, each with a
  reference). Part 2 (a scheduled job writing the questions itself, reviewed by the owner in a pull
  request) is built and part 3 (remembering the player) remains; see
  `docs/specs/2026-11-18-question-bank-design.md`.
- [ ] **Ask general questions about Catalonia, not only at the Barcelona stop.** The players are
  in Catalonia (cicle superior), yet Catalan places, history and traditions only come up at the
  Barcelona stop, plus the Catalan-language questions. Geography,
  history and culture questions are always tied to one of the 6 cities, and the picker's general
  turns only draw maths, science, language, english, catalan and citizenship (see *The picker* in
  `docs/specs/2026-11-18-question-bank-design.md`). Wanted: questions about Catalonia (e.g.
  Montserrat, the Pyrenees, the Ebre delta, castells, Sant Jordi, caga tió) that can come up on a
  general turn, in Spanish or Catalan, suited to ages 10 to 12. Needs a design step first:
  how they are marked (a new place like `catalunya`, or a topic), how often a game may ask them,
  and how they fit the picker's rules and the two-`ca`-questions cap.

## Cities

- [ ] **Rotate the cities: a pool of about 10, 6 per trip.** Agreed with the owner on 2026-11-24
  instead of adding a 7th stop. A 7th stop was turned down because the stars are built around 6
  (3 gifts to pass, 6 express for the fifth star), it makes the game about 15% longer, and
  "longer games" is an anti-goal in `docs/specs/2026-11-16-five-stars-design.md`. A trip keeps
  6 stops, the "Ciudad N/6" scoreboard and the stars. Each game takes its stops from a larger
  pool, so repeat players see new places. Wait until the 6 current city pools reach about 10
  questions each (they are at 9). Before that, rotating would only spread the repeats
  around. The test fix that used to block this is done.
  Proposed, to settle in the design step:
  - Pool: the 6 current cities plus Valencia (Ciudad de las Artes y las Ciencias), Granada
    (Alhambra), Tenerife (El Teide; chosen by the owner over Palma for its volcanic geography
    and the Teide national park) and, last and optional, A Coruña (Torre de Hércules, a Roman
    lighthouse and World Heritage site; chosen by the owner over Málaga, which would have been
    the third city in Andalusia; it is the second city in Galicia, about 70 km from Santiago,
    so the two can share a route). The stop is
    named `Tenerife`, not `Santa Cruz de Tenerife`: its questions cover the whole island, and a
    long name risks the narrow-screen scoreboard wrap noted below.
  - Route: Barcelona is always first. The other 5 are drawn at random and sorted by a fixed
    ring order around the peninsula (Barcelona, Zaragoza, Bilbao, A Coruña, Santiago, Madrid,
    Sevilla, Granada, Valencia, Tenerife), so every route makes sense on a map. Tenerife is off
    the mainland, so it is last in the ring and always the last stop when drawn. A new pure
    `APN.pickRoute(level, rng)` feeds `pickQuestions` a route in place of the level.
  - Each new city needs a landmark SVG in `js/ui.js` and at least 6 questions (geography,
    history, sports and culture, difficulty 1 and 2) before it joins the pool. The question
    build checks that minimum. The city's pull request can hold those questions, then the
    batch job grows its pool.
  - Order: the test fix above, then the current city pools to about 10, then the rotation code
    with the current 6 cities (same game, ring order), then one pull request per new city.

## Loading and size

- [ ] **Load the question bank progressively once it is big enough to matter.** Raised by the
  owner on 2026-11-28 while the bank keeps growing: should the questions stop being loaded all at
  once and arrive on demand instead? Deferred on purpose, with a threshold. On that date the bank
  held 150 questions and `js/questions.js` (the generated bank, 88 topics) weighed 125 KB, 20.9 KB
  gzipped, of a page that totals about 31 KB gzipped; that is **139 B gzip per question**, less
  than a photo thumbnail, downloaded once and cached, never again per city or per game. Revisit
  when the bank passes **about 1,000 to 1,500 questions** (~140 to 210 KB gzipped; 1,000 would be
  ~140 KB, 2,000 ~280 KB).
  Why not now, besides the size: loading on demand contradicts today's "open `index.html`", since
  `fetch()` on `file://` fails and the game would need a server; the panel would show empty while
  the first questions arrive, exactly when a child has just tapped "¡A repartir!"; and it costs
  more round trips, not fewer, because a game uses 6 questions but `APN.pickQuestions` needs the
  ids and metadata of every candidate (place, subject, topics, lang), so fetching only the chosen
  six means 6 requests where one file did the job.
  Shape if the threshold is reached: not one file per subject (a game spans all 10, so it would
  load every file anyway) but a build-time **index** kept in memory, mapping id to place, subject,
  topics, lang and difficulty, with the text split into chunks fetched only for the 6 questions
  picked and the next chunk prefetched while the sleigh flies. Only worth it once the game is
  served over HTTP.
  Cheap cut available meanwhile, if the payload ever annoys: `references` (9.5 % of the raw bytes)
  and `curriculum` (10.3 %) are never read by the game, only by the coverage reports; dropping them
  from the generated file takes it from 19.6 KB to 15 KB gzipped. It is not free, because
  `scripts/curriculum-pools.js` and `tests/curriculum-pools.test.js` count on `APN.QUESTIONS` and
  would have to read `questions/*.json` instead.

## Difficulty

- [ ] **Move the difficulty with the player.** The questions carry difficulty 1, 2 or 3 (1 is a
  direct recall, 2 applies or relates two sabers, 3 is two steps or a less obvious application),
  but the picker ignores it and every game draws the same mix. Wanted: when the player does well,
  the next questions go up a level; when they miss, down. Two ways: between games (store a skill
  level in localStorage and prefer that difficulty next time) or within a game (pick each question
  after the previous answer, which is a bigger change to `pickQuestions`, `createGame` and the UI).
  Decide which before starting.

## Sound

- [ ] **Check the sound on a real iPhone (waiting for someone with an iPhone).** The sound has
  been checked by ear only on a computer and an Android phone. On an iPhone, Safari can leave the
  Web Audio context "interrupted" after the phone is locked and unlocked mid-trip. The game
  already resumes the context when the page becomes visible again and before every sound
  (`js/sound.js`), so this is a confirmation, not a known bug. To check: start a trip with sound
  on, lock the phone for a few seconds, unlock it, answer one question; music and effects must
  play again.

## Language

- [ ] **In Catalan, ask for Catalan questions.** The screens already come in Spanish and Catalan
  (`js/text.js`, see `docs/specs/2026-11-28-interface-language-design.md`), but the bank is 117
  Spanish, 25 Catalan and 18 English, and
  `APN.pickQuestions` caps the Catalan ones at 2 per game (`MAX_CATALAN_PER_GAME`), so a child who
  chooses Catalan still reads most questions in Spanish. The cap exists so a Spanish-speaking
  child does not get stuck; in Catalan it could be raised or dropped. Decide whether it is worth
  doing at all: it changes the picker, its tests (they count the Catalan questions of a game) and
  the difficulty balance, because the Catalan questions are not spread evenly across subjects and
  cities. The batch skill also keeps a pool's Catalan share at or below a third, which would need
  revising for the pools a Catalan game prefers. Design note: "Phase 2" in
  `docs/specs/2026-11-28-interface-language-design.md`.
- [ ] **The English questions gloss English words in Spanish, also in Catalan.** A question such as
  «Which English word means «{hermano}»?» explains each English word in Spanish inside braces
  («Brother» ({hermano})), and the game marks those words as Spanish for screen readers. A child
  playing in Catalan should read the gloss in Catalan. Needs a format decision first: either the
  braces mean "the interface language", with both versions stored (`{caliente/calenta}`), or the
  question carries a second version of each gloss. Then the build rules (the length limits skip the
  braces), `APN.splitSpanish` and the `lang` it marks, `APN.plainText`, the browser test that checks
  the marks, and the 18 English questions, all of which gloss something.

## Noted during development

- [ ] **The scoreboard can take three rows on a narrow screen.** At 360 px wide, a long city name
  (`Santiago de Compostela`) plus five delivered gifts (`🎁🎁🎁🎁🎁`) may wrap the scoreboard to a
  third row and push the fourth answer below the fold again. Not reproduced yet; the browser
  tests only cover the first two cities at that size.
- [ ] **No independent code review has been run** on level 1.
- [ ] **Revisit the sound of the reindeer mishap.** It is a comic nose-blow (two honks) used
  as a placeholder: the owner was not convinced by any of the generated sneezes tried during the
  design. Options: another generated sound, or one short recorded sneeze with a licence that
  allows it (it would be the game's first asset file).
