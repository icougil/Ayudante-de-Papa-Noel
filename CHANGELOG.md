# Changelog

What the game and the project have gained, by date, newest first. The game has no version numbers,
so the date and the commit are the version. This page is the digest for whoever reads the project:
the commit history has every detail, and each design has its own file in `docs/specs/`.

Work that is not done yet lives in `BACKLOG.md`.

## 2026-12-31

- 10 questions added: catalan, english, language, Sevilla, Madrid, Zaragoza, Santiago, A Coruña and
  Valencia.

## 2026-12-21

- 10 questions added: catalan, language, english, maths, science, A Coruña, Granada and Tenerife.

## 2026-12-17

- 10 questions added: maths, citizenship, language, catalan and english.

## 2026-12-13

- 10 questions added: citizenship, maths, science, A Coruña, Granada and Tenerife.

## 2026-12-06

- 10 questions added: maths, language, catalan, english, sports, culture and geography.

## 2026-12-02

- 10 questions added: maths, citizenship, language, catalan and english.

## 2026-11-30

- Two of the three sports questions that asked the same thing (losing a match and which attitude
  helps) were replaced: one now asks about stereotypes in sport, the other about accepting the
  referee's decision.

## 2026-11-29

- New cities: A Coruña, Granada, Valencia and Tenerife reach 6 questions each, so trips can now
  stop there. 10 questions added.
- `npm run similar` lists the prompts that open with the same four words, and a question batch now
  greps its fact across the whole bank before writing it, so a new question no longer repeats a fact
  that another subject's file already holds.
- A trip draws its 6 cities from a pool of 10 and follows a route around the map, with Barcelona
  always the first stop. Valencia, Granada, Tenerife and A Coruña join the pool with their
  landmark drawings; each one enters the trips when its questions reach 6.

## 2026-11-28

- The screens can be read in Spanish or Catalan: the CA / ES switch sits next to the sound one on
  the cover and the result, a browser in Catalan starts in Catalan, and the choice is remembered.
  The questions keep their own language.
- The right answer is no longer always the first option: the bank spreads it over the four
  positions, every new batch must do the same, and a test fails if one position takes more than a
  third of the bank.
- `npm run sources` prints every question with its curriculum block and the page where its fact can
  be checked, so the bank can be audited without publishing an answer key.
- The README opens with a welcome in Spanish and Catalan, in the languages the players speak, and
  links the official cicle superior curriculum.
- A test proves the options are really shuffled before every game.
- 20 questions added.
- The closed work left `BACKLOG.md` and lives here.

## 2026-11-27

- Every question and its four answers fit on a 360×640 screen, checked by the browser tests over
  the whole bank.
- The browser tests run on a fake clock, so a full game takes seconds instead of a minute.
- 20 questions added.

## 2026-11-26

- The image-rights question points at a reference that works.

## 2026-11-25

- Every question is anchored to a cicle superior area and block, and the batch job fills the
  thinnest pools and blocks first, breaking ties at random.
- The batch instructions cover many sports rather than mostly football, prefer the least used topic
  of a subject, never bring back a question removed in the past, and keep session links out of
  commits and pull requests.
- The picker tests no longer depend on how many questions a city has, so the first stop can grow.
- 50 questions added.

## 2026-11-24

- The scheduled question job is documented, and its instructions live in
  `.claude/skills/write-question-batch/`.
- The backlog takes up rotating the cities: about 10 in the pool, 6 per trip.

## 2026-11-23

- A new game prefers the questions the player has not seen, so repeats are rarer.
- The Pages upload runs in its own job, before the deploy, so deploys stop failing with a missing
  artifact.
- 10 questions added.

## 2026-11-20

- Every pull request description carries a link that plays its branch, so a change can be tried on
  a phone before merging.
- Four city questions that were too specialised for ages 10 to 12 were replaced.

## 2026-11-19

- About 30 new questions from the cicle superior curriculum, a third of them in Catalan, so the
  bank reaches about 90.
- English questions gloss their key words in Spanish, and screen readers read those words as
  Spanish.
- The build checks the length, the language rules and the blank text of every question.

## 2026-11-18

- The questions live in one JSON file per subject and the game loads a script generated from them.
- Each question carries its language, so screen readers read it right.
- A game spreads its questions over subjects and topics, and asks at most two in Catalan.
- Each release is stamped with its date and commit, so browsers load fresh files.
- The tab shows Santa instead of asking for a missing `favicon.ico`.
- Node.js 24 is the test minimum.

## 2026-11-17

- Music during the trip and a sound for each event of a game, generated in the browser, with a
  switch on every screen that is remembered.
- The result screen rates a level with up to five stars.
- The specs and plans move to `docs/specs/` and `docs/plans/`.

## 2026-11-16

- A level is passed with three gifts, and the last two stars need express deliveries.

## 2026-11-15

- Level 1 (Spain): six cities, a gift for each right answer, and a game that plays from
  `index.html` with no build step.
- CI runs the unit tests and the desktop and phone browser tests, and publishes only when they
  pass.
- Visits are counted with Umami, without cookies.
- The README shows a screenshot and links the published game.
- A backlog and the project language rules are added.
