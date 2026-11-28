// Shared by the browser tests. By default they open index.html straight from disk, the way the
// README tells players to; set APN_URL to test a served or published copy instead.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect } = require('@playwright/test');

const GAME_URL = process.env.APN_URL || pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

// The visit counter is an external script the page load would otherwise wait for: answer it with
// an empty script, so the tests never depend on that service being reachable.
const ANALYTICS_SCRIPT = 'https://cloud.umami.is/**';

// Opens the game without clicking anything.
async function openGame(page) {
  await page.route(ANALYTICS_SCRIPT, (route) =>
    route.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.goto(GAME_URL);
}

// Replaces the sound methods that ui.js calls with wrappers that push [method, ...args] to
// window.__soundCalls and still call the original.
async function recordSounds(page) {
  await page.evaluate(() => {
    window.__soundCalls = [];
    for (const method of ['play', 'startMusic', 'stopMusic', 'setTurbo']) {
      const original = globalThis.APN.sound[method];
      globalThis.APN.sound[method] = function (...args) {
        window.__soundCalls.push([method, ...args]);
        return original.apply(this, args);
      };
    }
  });
}

async function startGame(page) {
  await openGame(page);
  await page.locator('#button-start').click();
  await expect(page.locator('#options button')).toHaveCount(4);
}

// Clicks the right answer, or the first wrong one, of the question on screen.
async function answer(page, right) {
  const prompt = await page.locator('#prompt').textContent();
  const correctText = await page.evaluate((text) => {
    const question = globalThis.APN.QUESTIONS.find((q) => globalThis.APN.plainText(q.prompt) === text);
    return question.options[question.correct];
  }, prompt);
  const buttons = page.locator('#options button');
  const texts = await buttons.allTextContents();
  const index = right ? texts.indexOf(correctText) : texts.findIndex((text) => text !== correctText);
  await buttons.nth(index).click();
}

async function pageScrolls(page) {
  return page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight);
}

// Advances the fake clock until Santa circles over the city (the waiting notice is shown).
async function waitForArrival(page) {
  const waiting = page.locator('#notice .notice-waiting');
  for (let i = 0; i < 6 && !(await waiting.isVisible()); i++) {
    await page.clock.runFor(10_000);
  }
  await expect(waiting).toBeVisible();
}

// Long enough for the 1.5 s boost and the 2.5 s notice of a right answer.
const ADVANCE_MS = 4_200;

// Starts a game with the fake clock, so the pauses between cities do not run in real time.
async function startGameWithClock(page) {
  await page.clock.install();
  await startGame(page);
}

// Plays the cities: a right answer is given at once (an express delivery), a wrong one is
// followed by "Seguir". The scoreboard check depends on the language as little as possible.
// With `lates` (needs the fake clock), the answer of a city whose entry is true waits until Santa
// has reached the city (not an express delivery); the flight is made fast by advancing the clock.
// With `clock`, the pause after every answer is fast-forwarded too.
async function playGame(page, rights, lates = [], { clock = false } = {}) {
  for (let city = 1; city <= rights.length; city++) {
    await expect(page.locator('#scoreboard-city')).toContainText(city + '/6');
    await expect(page.locator('#options button:enabled')).toHaveCount(4);
    if (lates[city - 1]) {
      await waitForArrival(page);
    }
    await answer(page, rights[city - 1]);
    if (!rights[city - 1]) {
      await page.locator('#button-next').click();
    }
    if (clock) {
      await page.clock.runFor(ADVANCE_MS);
    }
  }
}

// The late answers need the fake clock, installed before the page loads. The pauses and notices
// after an answer are fast-forwarded too.
async function playWithClock(page, rights, lates) {
  await startGameWithClock(page);
  await playGame(page, rights, lates, { clock: true });
  await expect(page.locator('#screen-result')).toBeVisible();
}

module.exports = {
  openGame, recordSounds, startGame, answer, pageScrolls,
  waitForArrival, ADVANCE_MS, startGameWithClock, playGame, playWithClock,
};
