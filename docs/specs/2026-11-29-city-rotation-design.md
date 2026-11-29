# Rotate the cities: a pool of 10, 6 per trip — design

Date: 2026-11-29. Agreed with the owner in conversation on 2026-11-24 (the pool) and on 2026-11-29
(this design, including the soft activation below).

## Intent

Every trip always visits the same six cities in the same order, so a repeat player sees the same
places and the same city questions. The owner wants each trip to draw its six stops from a larger
pool, so games are more varied and cover more of the geography.

A trip keeps **6 stops**: the stars are built around 6 (3 gifts to pass, 6 express for the fifth
star), a 7th stop makes the game about 15% longer, and "longer games" is an anti-goal in
`2026-11-16-five-stars-design.md`.

## Goals

- A trip draws its 6 stops from a pool of 10 cities; Barcelona is always the first stop.
- A city only takes part in a trip once it already has 6 questions: adding a city to the pool is
  harmless until the bank can feed it, and the city **activates by itself** when it reaches 6.
  The question batch is told to feed the activating cities first (below).
- The stops of a trip are always in a fixed geographic ring order, so the route makes sense on a
  map; Tenerife, off the mainland, is last whenever it is drawn.
- Adding a city is data and art: no change to `pickQuestions`, the screens or the stars.

## Non-goals

- A 7th stop, a longer trip, or a player choice of cities.
- Changing the questions' format, the picker's rules (alternating place/general, at most two
  Catalan, subject and topic spread) or the seen-questions memory.
- Remembering the route across a reload: a refresh starts a new trip, as today.

## Anti-goals

- A route that jumps back and forth on the map.
- A trip that fails to start because a city of the pool has too few questions.
- Making the game longer.

## Approaches

1. **A pool of 10 cities, 6 stops per trip** (chosen by the owner on 2026-11-24, after rejecting a
   7th stop).
2. A 7th stop. Rejected: the stars and the length, above.
3. Only keep growing the question bank. Rejected: it adds variety inside the same six places, not
   new places.

## Design

### The pool (`js/data-level-1.js`)

`APN.LEVELS[0]` keeps `id` and `name` and gains the pool and the ring:

- `stops`: the pool, all 10 cities, in ring order, one entry per city:
  `{ id, name, landmark, art }`.
  - Today's six: `barcelona` (Sagrada Família), `zaragoza` (Basílica del Pilar), `madrid` (Puerta
    de Alcalá), `sevilla` (La Giralda), `santiago` (Catedral de Santiago), `bilbao` (Museo
    Guggenheim).
  - New: `valencia` (Ciudad de las Artes y las Ciencias), `granada` (Alhambra), `tenerife` (El
    Teide) and `a-coruna` (Torre de Hércules). The owner left A Coruña optional; if it is dropped,
    the pool has 9.
  - The stop is named `Tenerife`, not `Santa Cruz de Tenerife`: its questions cover the whole
    island, and a long name risks the narrow-screen scoreboard wrap.
- `ring`: the geographic order of the pool, from the first stop to the last:
  `['barcelona', 'zaragoza', 'bilbao', 'a-coruna', 'santiago', 'madrid', 'sevilla', 'granada',
  'valencia', 'tenerife']`. Barcelona is first and Tenerife last.
- `APN.MIN_CITY_QUESTIONS = 6`: the questions a city needs before a trip may visit it. The owner
  chose 6 over the ~10 that once gated the rotation: a city becomes playable sooner, and its pool
  starts repeating after about two trips until the batch grows it.
- `art`: each city's landmark SVG, 100×120 viewBox content, as today. The `LANDMARKS` map and its
  `WINDOW_COLOR` constant leave `js/ui.js` and move here, one field per city: a city is one entry,
  and a test can fail when a new city has no art. Today a missing entry renders an empty
  silhouette. **The four new cities bring their art in the same change** as the pool, so
  activation depends only on the questions and the question batch never has to draw anything.
- `APN.SUBJECTS` and the rest of the file do not change.

### Picking the route (`js/game-logic.js`)

`APN.pickRoute(level, bank, age, rng)` is a new pure function, shaped like `pickQuestions`:

- **Eligible cities**: the stops of the level that have at least `APN.MIN_CITY_QUESTIONS`
  questions in `bank` whose `minAge <= age <= maxAge`. A city below the minimum is simply not in
  the draw; it activates on the first game after its 6th question lands, with no other change.
- Returns a route with the same shape as a level, `{ id, name, stops }`, so `APN.pickQuestions`
  takes it unchanged.
- `stops` holds `APN.STOPS_PER_LEVEL` (6) different eligible cities, sorted by their position in
  `ring`. The first is the first eligible one in ring order — Barcelona, which
  `tests/data.test.js` keeps above the minimum. The other 5 are drawn at random from the rest,
  each equally likely.
- Tenerife, last in the ring, is therefore always the last stop when drawn.
- The same rng sequence yields the same route.
- Fewer than 6 eligible cities throws `Not enough cities for a trip`.
- `pickQuestions` is not touched: it already reads only `level.stops` (six of them here), not
  `level.ring` or the whole pool.

### The trip (`js/ui.js`)

- `const level = APN.LEVELS[0]` becomes a mutable `route`, assigned in `startGame` with
  `APN.pickRoute(APN.LEVELS[0], APN.QUESTIONS, AGE, Math.random)` before the first `startLeg`, and
  passed as the first argument of `APN.pickQuestions`. The cover does not need a route; nothing
  reads it before the first game.
- The four places that read the level read `route` instead: `startGame`, `startLeg`,
  `renderScoreboard` and the arrival notice in `advance`.
- `cityHTML(stop)` renders `stop.art`.
- The scoreboard keeps `Ciudad {n}/{total}: {name}` with `total` 6, and the stars, the express
  bonus and the mishaps are untouched.

### The question bank contract

- A question's `place` is a city of the pool or `general`; the build validates it against
  `level.stops` as today (now all 10 cities). The build needs no other change: a city with 0 or 5
  questions is legal and inactive.
- A question whose `place` is not in the pool, or a city with questions outside the pool, is still
  a build error: that is an id typo or an orphan, and it would stay invisible with no other signal.
- `tests/data.test.js` requires, for every city of the pool: `art` and `landmark` non-empty; and
  for Barcelona (the first stop): at least `APN.MIN_CITY_QUESTIONS` questions. For every city that
  can currently be drawn: 2 subjects and at least one question of difficulty 1 and one of 2.
- `npm run pools` already counts every city of the pool, so the four new ones show at 0, `below`,
  and the batch job fills them like any other thin pool.

### The question batch (`write-question-batch` skill)

The batch sorts **curriculum blocks before pools**, and a city's geography and history questions go
to `medi/societats-i-territoris`, which is `high` (41 questions today) and frozen while any block is
below its floor of 3 (22 blocks, 22 questions missing). Under today's rules the four new cities
could stay at 0 for months, so the skill gains an **activation exception**:

- A city of the pool with fewer than `APN.MIN_CITY_QUESTIONS` questions is **activating**.
- Each batch gives at most **2 questions to each activating city**, before the block-first choice,
  and at most **8 of its 10** in total. The other 2 follow the ordinary rules, so the block floors
  keep moving.
- An activating city's geography and history questions may use `medi/societats-i-territoris` even
  while it is `high`, only until the city reaches 6 questions. Its 6 questions cover its four
  subjects (geography, history, sports, culture), as the skill already asks for a city. Cost,
  accepted by the owner: `medi/societats` grows from 41 towards about 57 as the four cities
  activate (about 4 of each city's 6 are geography or history).
- Everything else in the skill holds: own words, references, curriculum anchor, difficulty spread,
  length limits, at most 3 per pool, Catalan share, answer positions.
- The pull request that takes a city to 6 adds its `CHANGELOG.md` line, because from then on the
  player can land there.

### Landing

One change: the rotation, the 10-city pool, the four new `art`s, the activation rule in the
question-batch skill and the tests. With 10 cities in the pool and 6 eligible, the game plays
exactly as today (same six stops, now in ring order), so nothing changes on screen yet:

- Valencia, Granada, Tenerife and A Coruña are in the pool and in the route ring from day one, and
  inactive.
- The scheduled question batch sees four new pools at 0 in `npm run pools` and feeds them under the
  activation exception. The batch that makes a city reach 6 activates it in the next game, with no
  code and no other pull request: about three batches (nine days) for the four cities.
- A route selects 6 of the eligible cities: while only the current six are eligible there is one
  possible route, so the visible variety starts with the first activation.

## What is left to the builder

- Whether the sampling draws 5 with a partial Fisher–Yates shuffle or with repeated `randomIndex`
  and a rejection set (suggestion: the shuffle already used in `shuffleOptions`).
- The exact name of the mutable variable in `js/ui.js` (`route` is the suggestion) and whether
  `level` stays as `APN.LEVELS[0]` for the pool reference.
- Whether the eligibility count is a private helper inside `pickRoute` or an exported
  `APN.eligibleCities(level, bank, age)`; the second lets the report reuse it (suggestion: private
  first, it is three lines).
- Whether the ring lives on the level or as an `APN.ROUTE_RING` constant (suggestion: on the
  level, so a future level can bring its own pool).

## Tests

`tests/data.test.js`:

- `the level lists the pool in ring order`: `stops` ids equal `ring`; 9 or 10 cities; no repeats;
  `barcelona` first, `tenerife` last. Fails today (six stops, not in ring order).
- `every stop of the pool has its art and its landmark`: every stop has non-empty `art` and
  `landmark`. Passes once the art moves into the data file; fails for a city added without art.
- `Barcelona has at least six questions`: the one city that is always the first stop. Passes
  today.
- `every city that can be drawn has two subjects and difficulties 1 and 2`: for each city with at
  least `APN.MIN_CITY_QUESTIONS` questions. Passes for the current six; fails for a new city once
  it activates with a single subject or without difficulty 2.
- `the current bank feeds at least six eligible cities`: the draw can always fill a trip, and
  catches a pool that lost its questions. Passes today.

`tests/game-logic.test.js`:

- `pickQuestions takes the six stops of the route it receives`: a synthetic 10-city level and its
  explicit 6-city route; the place turns are those six ids and the result holds 6 questions, not
  10. Fails today (10 stops picked). The existing picker tests change only to pass an explicit
  route built from today's six ids, so their assertions stay.
- `pickRoute never draws a city with fewer than six questions`: a synthetic level of 10 cities
  whose bank gives 5 of them 6 questions and 5 of them 5; over 200 routes, only the first five
  appear, and the first stop is the first eligible in ring order. Fails today (no function).
- `pickRoute draws a city as soon as it has six questions`: the same fixture, one more question
  for one of the inactive cities; that city appears in some of 50 routes.
- `pickRoute returns six different stops, the first eligible in ring order first`: 200 routes; 6
  ids, no repeats, the expected first id.
- `pickRoute keeps the stops in ring order`: for the same routes, the ring positions are strictly
  increasing (which also puts Tenerife last when drawn).
- `pickRoute gives different routes as the rng varies`: a small seeded generator; at least 3
  different routes in 20 draws.
- `pickRoute is deterministic for the same rng values`: two calls with the same values are equal.
- `pickRoute throws when fewer than six cities are eligible`: a level with 10 cities but only 5
  with 6 questions throws `Not enough cities for a trip`; so does a pool of 5 cities.

`tests/question-pools.test.js`:

- `the current bank has one pool per city and per general subject`: `stopIds.length +
  GENERAL_SUBJECTS.length` pools (16), whose counts add up to the bank. Fails today while it
  expects the literal 12.

`e2e/game.spec.js`:

- `the scoreboard names the city of the route with its total of six`: the first leg shows
  `Ciudad 1/6: <name>`, the second `Ciudad 2/6: <name>`, and the six names of a trip are
  different. Passes today; guards the route-shaped scoreboard.

## Docs

- `README.md`: "A level has 6 cities" becomes a trip of 6 stops drawn from a pool of 10; the Spain
  line lists the pool; the file table says the pool and the ring.
- `BACKLOG.md`: the *Rotate the cities* item is done with this change (delete it); the "Grow the
  question bank" item gains the four new city pools at 0, which the job fills until each activates.
- `CHANGELOG.md`: the rotation itself gets no line, because nothing changes on screen while only
  six cities are eligible; each new city gets its line ("New city: Valencia") in the question-batch
  pull request that lifts it to 6 questions, which is the change a player notices.
- `docs/specs/2026-11-18-question-bank-design.md`: the `place` rule says "a city of the pool".
- `.claude/skills/write-question-batch/SKILL.md`: "each of the six cities" becomes "each city of
  the pool"; step 2 gains the activation exception (2 per activating city, 8 of 10 at most, and
  `medi/societats` allowed for their geography and history until they reach 6).

## Acceptance

- One trip never repeats a city, always starts in Barcelona, and its stops follow the ring order.
- A trip still has 6 stops, the scoreboard says `Ciudad N/6`, and the stars behave as before.
- With four cities at 0 questions, games start and play as today.
- Adding questions to one of the four cities activates it with no code change; `npm run pools`
  shows it above the minimum.
- The batch gives the activating cities up to 2 each and they reach 6 in about three batches,
  while the block floors keep moving with the other 2 questions.
- A city added without art, or a question whose `place` is not in the pool, turns `npm test` red.
