// The interface in Spanish and Catalan. The questions keep their own language: only the screen
// text changes.
const { test, expect } = require('@playwright/test');
const { openGame, startGame, playWithClock } = require('./helpers');

const SIX_RIGHT = [true, true, true, true, true, true];

test('the cover switches to Catalan and the choice survives a reload', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('#cover-title')).toHaveText('Ayudante de Papá Noel');
  await expect(page.locator('#button-start')).toHaveText('¡A repartir!');

  const toggle = page.locator('#screen-start .lang-toggle');
  await expect(toggle).toHaveText('CA');
  await expect(toggle).toHaveAttribute('aria-label', 'Cambiar al catalán');
  await toggle.click();

  await expect(page.locator('#cover-title')).toHaveText('Ajudant del Pare Noel');
  await expect(page.locator('#cover-text')).toHaveText('Ajuda el Pare Noel a repartir els regals per Espanya.');
  await expect(page.locator('#button-start')).toHaveText('A repartir!');
  await expect(toggle).toHaveText('ES');
  await expect(toggle).toHaveAttribute('aria-label', 'Canviar al castellà');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ca');

  await page.reload();
  await expect(page.locator('#cover-title')).toHaveText('Ajudant del Pare Noel');
});

test('a Catalan game writes the trip and the result in Catalan', async ({ page }) => {
  await openGame(page);
  await page.locator('#screen-start .lang-toggle').click();
  await page.clock.install();
  await page.locator('#button-start').click();

  await expect(page.locator('#scoreboard-gifts')).toHaveText('Regals entregats: 0');
  await expect(page.locator('#scoreboard-city')).toContainText('Ciutat 1/6');
  await expect(page.locator('#button-next')).toHaveText('Segueix');

  await playWithClock(page, SIX_RIGHT, []);

  await expect(page.locator('#screen-result')).toBeVisible();
  await expect(page.locator('#result-title')).toHaveText('Nivell superat!');
  await expect(page.locator('#result-stars')).toHaveAttribute('aria-label', '5 de 5 estrelles');
  await expect(page.locator('#result-next-star')).toHaveText('Puntuació perfecta!');
  await expect(page.locator('#result-gifts')).toHaveText('Has entregat 6 de 6 regals.');
  await expect(page.locator('#result-express')).toHaveText('Lliuraments exprés: 6 ⚡');
  await expect(page.locator('#button-again')).toHaveText('Torna a jugar');
});

test('a wrong answer in Catalan names the right answer and keeps its own language', async ({ page }) => {
  await openGame(page);
  await page.locator('#screen-start .lang-toggle').click();
  await startGame(page);

  const prompt = await page.locator('#prompt').textContent();
  const correct = await page.evaluate((text) => {
    const q = globalThis.APN.QUESTIONS.find((x) => globalThis.APN.plainText(x.prompt) === text);
    return q.options[q.correct];
  }, prompt);
  const buttons = page.locator('#options button');
  const texts = await buttons.allTextContents();
  await buttons.nth(texts.findIndex((t) => t !== correct)).click();

  const notice = page.locator('#notice');
  await expect(notice.locator('p', { hasText: 'La resposta correcta era' })).toBeVisible();
  // The mishap is screen text, so it is in Catalan; the question keeps the language it was written in.
  await expect(page.locator('#scoreboard-city')).toContainText('Ciutat 1/6');
});

test.describe('a browser in Catalan', () => {
  test.use({ locale: 'ca-ES' });

  test('starts the game in Catalan without touching anything', async ({ page }) => {
    await openGame(page);
    await expect(page.locator('#cover-title')).toHaveText('Ajudant del Pare Noel');
    await expect(page.locator('#screen-start .lang-toggle')).toHaveText('ES');
  });
});

test('the language switch is not on the trip screen', async ({ page }) => {
  await startGame(page);
  await expect(page.locator('#screen-trip .lang-toggle')).toHaveCount(0);
  await expect(page.locator('#screen-trip')).toBeVisible();
});
