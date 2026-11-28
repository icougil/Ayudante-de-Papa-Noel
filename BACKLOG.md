# Backlog

Work that is agreed to be worth doing but not started. Each item is taken one at a time: design
it, implement it, tick it. An item holds enough context to be picked up without the conversation
it came from.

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
- [x] **The owner reviews the 60 current questions** in `questions/*.json` for correctness and
  tone. Done: four city questions were too specialised for ages 10 to 12 (the Guggenheim's
  architect, the sierra between Madrid and Castilla y León, the river that forms the ría de Bilbao
  with the Ibaizábal, the Aljafería's century) and were replaced by easier ones on the same city
  and subject. The tests cannot judge whether a question suits the age, so a person must keep
  checking that for every new batch.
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
- [x] **Let the first stop (Barcelona) have more than 5 questions without breaking a test.** Done:
  the picker tests no longer depend on how many questions a city has, and Barcelona has 9.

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

- [x] **Add music and sound effects, with a way to turn them on and off.** The game is silent
  and feels flat. Wanted: background music while flying, and sound effects for the events of a
  game (a right answer and its delivery, an express delivery, turbo, each mishap, arriving at a
  city, the result screen). The player must be able to switch sound on and off, and the choice
  should be remembered between games. Needs deciding: whether music and effects have separate
  switches; where the sounds come from and their licence (recorded files, or generated in the
  browser with the Web Audio API so there are no assets); and how it starts, since browsers
  block sound until the player's first tap (the "¡A repartir!" button is the natural moment).
- [ ] **Check the sound on a real iPhone (waiting for someone with an iPhone).** The sound has
  been checked by ear only on a computer and an Android phone. On an iPhone, Safari can leave the
  Web Audio context "interrupted" after the phone is locked and unlocked mid-trip. The game
  already resumes the context when the page becomes visible again and before every sound
  (`js/sound.js`), so this is a confirmation, not a known bug. To check: start a trip with sound
  on, lock the phone for a few seconds, unlock it, answer one question; music and effects must
  play again.

## Publishing

- [x] **Stamp a version into each published release.** After the sound was merged, the owner
  heard no sound on the published site: GitHub Pages sends `cache-control: max-age=600`, so a
  visit within 10 minutes of a release can mix old and new files from the browser cache. Wanted:
  the CI deploy job (`.github/workflows/ci.yml`, step `upload-pages-artifact`) stamps a version
  (date and commit) into the published copy, so each release loads fresh scripts and styles and
  the player or the owner can see which version is live. Opening `index.html` from disk must keep
  working. Decided: the deploy adds `?v=<commit>` to the local script and stylesheet references
  and fills the page's version with the date, time (Barcelona) and commit. The version shows
  tiny and faint at the bottom-right of the cover and is logged to the console. Still open:
  `index.html` itself stays cached for up to 10 minutes (GitHub Pages does not allow changing
  that header), so a visitor may get the previous release (usually whole) for a few minutes.
- [x] **Publish a playable preview of each pull request.** Today a change can only be played
  from a local checkout (`index.html` on the computer) or after merging, so checks on a real
  phone (see "Check the sound on a real iPhone") and a child trying a change both wait for the
  merge. Wanted: every pull request gets a link that plays its branch; the live site keeps
  working and keeps its version stamp. Decided: each pull request description carries a
  `Play this branch` link to htmlpreview.github.io, which loads the pull request's last push
  from GitHub through `refs/pull/<number>/head`, so it stays playable after the merge (rule in
  `CLAUDE.md`); nothing changes in the deploy or the Pages settings. The preview has no
  version stamp, and Umami does not count it. Not adopted: previews from a `gh-pages` branch
  with `rossjrw/pr-preview-action`, which would move the live deploy to that branch; kept as the
  fallback if htmlpreview.github.io goes away; if it is ever used, pin third-party actions to a
  commit; other candidates were `access-nri/pr-preview-action` and `peaceiris/actions-gh-pages`
  plus a comment step; previews of PRs from forks are not needed; previews are public like the
  repository.
- [x] **Let the owner redeploy `main` by hand from the Actions tab.** On 2026-11-23 the deploy of
  the merged PR failed three times in a row: `deploy-pages` found 0 artifacts right after a
  successful upload (open GitHub bug actions/deploy-pages#451, worse in the last days), and
  re-running only the failed job uploaded a second `github-pages` artifact, so retries then failed
  with "Multiple artifacts named github-pages". Done: the upload now runs in its own job, before
  the deploy job (the layout of GitHub's other Pages starters, which the bug does not hit), and
  the workflow has a `workflow_dispatch` trigger that deploys `main`. The README says to re-run
  the whole workflow after a failed deploy. Check after the first merge to `main`; if the bug
  still hits, retry the lookup in a step or deploy by artifact id once actions/deploy-pages#399
  is merged.

## Language

- [ ] **In Catalan, ask for Catalan questions.** The screens come in Spanish and Catalan (done, see
  "Noted during development"), but the bank is 117 Spanish, 25 Catalan and 18 English, and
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
- [x] **No favicon.** The published site answers 404 for `favicon.ico`, which shows as an error
  in the browser console. Fixed with an inline 🎅 SVG icon in `index.html`, so no icon file is
  requested.
- [x] **Screen text is not ready for translation.** The Spanish text the player reads sat in
  `index.html` and `js/ui.js`. Done on 2026-11-28: the strings live in `js/text.js`
  (`APN.TEXT.es` and `APN.TEXT.ca`), the game follows `navigator.language` and the CA / ES switch
  on the cover and the result remembers the choice; `js/game-logic.js` no longer holds a text.
  What it does not fix, and has its own items above: the mix of questions and the Spanish glosses
  of the English questions.
- [x] **The README says the tests run on Node.js 18 or later, but only Node 24 is exercised**
  (locally and in CI). Either test the oldest supported version in CI or raise the stated
  minimum. Raised the stated minimum to 24, the version CI uses: Node 18 and 20 are past
  end-of-life.
- [ ] **No independent code review has been run** on level 1.
- [ ] **Revisit the sound of the reindeer mishap.** It is a comic nose-blow (two honks) used
  as a placeholder: the owner was not convinced by any of the generated sneezes tried during the
  design. Options: another generated sound, or one short recorded sneeze with a licence that
  allows it (it would be the game's first asset file).
