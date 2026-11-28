# Interface in Spanish and Catalan

The screen text the player reads comes in Spanish and Catalan, chosen with a switch and remembered
between games. The questions are not translated: they stay in their own language, as they are
today.

## Why

The players are in Catalonia and the repository's welcome is already bilingual, but a child who
opens the game reads it all in Spanish. The README explains the same thing in both languages for
families; the game itself should too.

## Anti-goals

- **The questions are not translated.** The bank is multilingual by question: each one carries
  `lang`, the `catalan` pool is Catalan content and the `english` pool is the subject itself.
  Translating a prompt would duplicate 160 questions that then age apart. Prompts, options,
  explanations and the answer shown after a mistake keep their own language.
- **No server, no query parameter.** The game must keep working from `file://`.
- **No change to the picker.** The mix of Catalan and Spanish questions (at most two Catalan per
  game) is phase 2, decided separately, if ever.

## Choosing the language

- Stored under `apn.lang` in `localStorage`, values `es` and `ca`, read and written in `try/catch`
  like the sound (a blocked storage means the choice is not remembered, nothing else).
- **Initial value**: `ca` when `navigator.language` starts with `ca` (`ca`, `ca-ES`, `ca-AD`),
  otherwise `es`. A stored value wins over it; a stored value that is not exactly `es` or `ca` is
  ignored and the initial value is used.
- **The switch** is a 44×44 round button, the twin of the sound one, on the cover (top right,
  left of the sound switch) and on the result screen. It shows the language it switches **to**
  (`CA` while the game is in Spanish, `ES` while it is in Catalan), and its accessible name says
  the action. **It is not on the trip screen**: the scoreboard at 360 px already risks a third row
  (see `BACKLOG.md`), and changing the language mid-trip would mix two languages in one run.
- Switching applies at once, without a reload, and writes the key.
- `<html lang>` follows the choice.

## Contract: `js/text.js`

```js
APN.TEXT = { es: { /* key: text */ }, ca: { /* key: text */ } };
APN.LANG_KEY = 'apn.lang';
APN.defaultLang(navigatorLanguage) -> 'es' | 'ca'
APN.readLang(storage, navigatorLanguage) -> 'es' | 'ca'   // storage may be null
APN.writeLang(storage, lang) -> void                      // a throwing storage is ignored
APN.setLang(lang) -> void                                  // current language + <html lang>
APN.getLang() -> 'es' | 'ca'
APN.t(key, params = {}) -> string                          // replaces every {name}
```

- `t` throws `Unknown text key "x"` when the key does not exist: a missing string is a bug, never
  a blank line.
- Placeholders use braces: `{n}`, `{city}`, `{stars}`, `{max}`, `{delivered}`, `{total}`, `{name}`.
- `setLang` also sets `document.documentElement.lang` when there is a document (the unit tests run
  without one).
- Both languages must hold the same keys, and no value may be blank. A test checks both.
- `index.html` keeps its Spanish text as the no-JS default; `ui.js` re-applies every string with
  `t()` when it boots, so the page is still readable if the script never runs.
- The mishaps lose their text from `APN.MISHAPS` (which keeps `id` and `emoji`); `ui.js` asks for
  `mishap-<id>`. The sound keeps using `mishap.id`.

## The strings

Spanish is the current text, copied verbatim. Catalan is the proposal to review.

| key | Spanish | Catalan | Where |
|---|---|---|---|
| `title` | Ayudante de Papá Noel | Ajudant del Pare Noel | `<title>` and the cover `<h1>` |
| `cover-text` | Ayuda a Papá Noel a repartir los regalos por España. | Ajuda el Pare Noel a repartir els regals per Espanya. | Cover |
| `start` | ¡A repartir! | A repartir! | Cover button |
| `sound` | Sonido | So | Accessible name of the three sound switches |
| `language` | Idioma | Llengua | Accessible name of the language switch |
| `switch-to-catalan` | Cambiar al catalán | Canviar al català | Accessible name of the switch while in Spanish |
| `switch-to-spanish` | Cambiar al castellano | Canviar al castellà | Accessible name of the switch while in Catalan |
| `express` | Entregas exprés | Lliuraments exprés | Scoreboard title attribute |
| `next` | Seguir | Segueix | Trip button |
| `result-passed` | ¡Nivel superado! | Nivell superat! | Result title |
| `result-failed` | A Papá Noel le han faltado regalos. ¡Inténtalo otra vez! | Al Pare Noel li han faltat regals. Torna-ho a provar! | Result title |
| `stars` | {stars} de {max} estrellas | {stars} de {max} estrelles | Stars accessible name |
| `result-close-one` | ¡Casi! Te ha faltado 1 regalo. | Gairebé! T'ha faltat 1 regal. | Result line |
| `result-close-many` | Te han faltado {n} regalos. | T'han faltat {n} regals. | Result line |
| `result-perfect` | ¡Puntuación perfecta! | Puntuació perfecta! | Result line |
| `result-last-star` | Última estrella: ¡las {n} entregas exprés ⚡! | Última estrella: els {n} lliuraments exprés ⚡! | Result line |
| `result-next-star` | Siguiente estrella: entrega un regalo más. | Següent estrella: entrega un regal més. | Result line |
| `result-gifts` | Has entregado {delivered} de {total} regalos. | Has entregat {delivered} de {total} regals. | Result line |
| `result-express` | Entregas exprés: {n} ⚡ | Lliuraments exprés: {n} ⚡ | Result line |
| `again` | Jugar otra vez | Torna a jugar | Result button after passing |
| `retry` | Reintentar | Reintenta | Result button after failing |
| `gifts` | Regalos entregados: {n} | Regals entregats: {n} | Scoreboard |
| `city` | Ciudad {n}/{total}: {name} | Ciutat {n}/{total}: {name} | Scoreboard |
| `correct` | ¡Correcto! Regalo entregado 🎁 | Correcte! Regal entregat 🎁 | Notice |
| `correct-express` | ¡Correcto! Entrega exprés ⚡🎁 | Correcte! Lliurament exprés ⚡🎁 | Notice |
| `turbo` | ¡Turbo! 3 aciertos seguidos ✨ | Turbo! 3 encerts seguits ✨ | Notice |
| `wrong-prefix` | La respuesta correcta era:  | La resposta correcta era:  | Notice, before the answer |
| `waiting` | Papá Noel da vueltas sobre {city}... ¡piénsalo con calma! | El Pare Noel dona voltes sobre {city}... pensa-ho amb calma! | Notice while Santa circles |
| `mishap-storm` | ¡Tormenta de nieve! El regalo se ha perdido. | Tempesta de neu! El regal s'ha perdut. | Notice |
| `mishap-reindeer` | ¡Un reno se ha resfriado! El regalo no llega a tiempo. | Un ren s'ha refredat! El regal no arriba a temps. | Notice |
| `mishap-drop` | ¡El regalo se ha caído del trineo! | El regal ha caigut del trineu! | Notice |
| `sneeze` | ¡Achús! | Atxim! | Santa's speech bubble |

Notes that are part of the contract:

- Catalan writes exclamations and questions with a single `!` or `?`, never `¡` or `¿`.
- The full stop after the right answer in a wrong-answer notice is not translated (it is `.` in
  both), so it stays a literal in `ui.js`.
- The emojis and the `⚡` stay where they are; the count comes from the game, never from the string.
- `gifts` ends with a space in both languages: the gift emojis are appended after it.
- The version line the game logs to the console stays in Spanish; it is not screen text.

## Files

- `js/text.js` (new): the two dictionaries, the language choice, `t`.
- `js/text.test.js` → `tests/text.test.js` (new).
- `e2e/language.spec.js` (new).
- `index.html`: the script tag, the two switches (cover and result), the strings that become the
  no-JS default.
- `css/styles.css`: `.lang-toggle`, the twin of `.sound-toggle`, placed left of it.
- `js/ui.js`: every screen string through `t()`, the switch handler, `<html lang>`, the mishap text.
- `js/game-logic.js`: `APN.MISHAPS` keeps `id` and `emoji` only.
- `tests/game-logic.test.js`: the mishap test checks the ids and emojis, and the texts move to
  `tests/text.test.js`.
- `README.md`: "The game's screens are in Spanish and Catalan".

## Tests

`tests/text.test.js`

| Test | What it proves |
|---|---|
| `both languages have the same keys` | no string is left untranslated |
| `no string is blank` | no empty or whitespace-only value |
| `t replaces every parameter` | `{city}`, `{n}` and friends are substituted, including twice in one string |
| `t throws on an unknown key` | `Unknown text key "x"` |
| `defaultLang picks Catalan only for ca-*` | `ca`, `ca-ES`, `CA` give `ca`; `es-ES`, `en-US`, `''` give `es` |
| `readLang uses a stored es or ca and ignores anything else` | stored `fr`, missing key and broken JSON give the default |
| `writeLang survives a storage that throws` | private mode does not break the game |
| `setLang updates the document language` | `<html lang>` follows, with a fake document |

`e2e/language.spec.js`

| Test | What it proves |
|---|---|
| `the cover switches to Catalan and the choice survives a reload` | the switch works and `apn.lang` is remembered |
| `a Catalan game shows the scoreboard and the result in Catalan` | the translated strings reach the screen, not only the cover |
| `a browser in Catalan starts the game in Catalan` | `navigator.language` decides when nothing is stored |
| `the language switch is not on the trip screen` | no room for it at 360 px |

The existing browser tests keep passing unchanged: their browser reports `en-US`, which falls back
to Spanish. That is a constraint on `defaultLang`, not a coincidence.

## Out of scope

- **The glosses of the English questions** are in Spanish in braces (`Hot` ({caliente})). In a
  Catalan game they will still read Spanish. Fixing it means changing what the braces mean (the
  interface language, with both versions stored, e.g. `{caliente/calenta}`), the build rules, the
  reading as Spanish for screen readers and the 18 English questions. A later change, on its own.
- **Phase 2: the question mix.** In Catalan, the two-Catalan-questions cap could go away or rise,
  since it exists so a Spanish-speaking child does not get stuck. It changes `pickQuestions`, its
  tests and the difficulty balance; decide with the game in hand.
- Translating the questions themselves, which is an anti-goal.
