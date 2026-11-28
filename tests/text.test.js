const test = require('node:test');
const assert = require('node:assert/strict');
const APN = require('../js/text.js');

const memory = (initial = {}) => {
  const items = new Map(Object.entries(initial));
  return {
    getItem: (key) => (items.has(key) ? items.get(key) : null),
    setItem: (key, value) => items.set(key, String(value)),
  };
};

test('both languages have the same keys', () => {
  assert.deepEqual(Object.keys(APN.TEXT.es).sort(), Object.keys(APN.TEXT.ca).sort());
});

test('no string is blank', () => {
  for (const [lang, texts] of Object.entries(APN.TEXT)) {
    for (const [key, text] of Object.entries(texts)) {
      assert.equal(typeof text, 'string', `${lang} ${key}`);
      assert.ok(text.trim().length > 0, `${lang} ${key} is blank`);
    }
  }
});

test('every mishap of the game has a text in both languages', () => {
  require('../js/game-logic.js');
  for (const mishap of APN.MISHAPS) {
    for (const lang of APN.LANGS) {
      APN.setLang(lang);
      assert.ok(APN.t('mishap-' + mishap.id).length > 0, `${mishap.id} ${lang}`);
    }
  }
  APN.setLang('es');
});

test('t replaces every parameter it finds', () => {
  APN.setLang('es');
  assert.equal(APN.t('city', { n: 2, total: 6, name: 'Madrid' }), 'Ciudad 2/6: Madrid');
  assert.equal(APN.t('stars', { stars: 4, max: 5 }), '4 de 5 estrellas');
  assert.equal(APN.t('gifts', { n: 0 }), 'Regalos entregados: 0 ');
  APN.setLang('ca');
  assert.equal(APN.t('waiting', { city: 'Bilbao' }), 'El Pare Noel dona voltes sobre Bilbao... pensa-ho amb calma!');
  APN.setLang('es');
});

test('t throws on an unknown key', () => {
  APN.setLang('es');
  assert.throws(() => APN.t('no-such-key'), { message: 'Unknown text key "no-such-key"' });
});

test('defaultLang picks Catalan only for ca-*', () => {
  for (const tag of ['ca', 'ca-ES', 'CA', 'ca-AD']) {
    assert.equal(APN.defaultLang(tag), 'ca', tag);
  }
  for (const tag of ['es-ES', 'es', 'en-US', 'fr', '', undefined]) {
    assert.equal(APN.defaultLang(tag), 'es', String(tag));
  }
});

test('readLang uses a stored es or ca and ignores anything else', () => {
  assert.equal(APN.readLang(memory({ 'apn.lang': 'ca' }), 'es-ES'), 'ca');
  assert.equal(APN.readLang(memory({ 'apn.lang': 'es' }), 'ca-ES'), 'es');
  assert.equal(APN.readLang(memory({ 'apn.lang': 'fr' }), 'ca-ES'), 'ca');
  assert.equal(APN.readLang(memory(), 'ca-ES'), 'ca');
  assert.equal(APN.readLang(null, 'es-ES'), 'es');
  const broken = { getItem: () => { throw new Error('blocked'); } };
  assert.equal(APN.readLang(broken, 'ca-ES'), 'ca');
});

test('writeLang survives a storage that throws', () => {
  const storage = memory();
  APN.writeLang(storage, 'ca');
  assert.equal(storage.getItem(APN.LANG_KEY), 'ca');
  const broken = { setItem: () => { throw new Error('blocked'); } };
  assert.doesNotThrow(() => APN.writeLang(broken, 'ca'));
  assert.doesNotThrow(() => APN.writeLang(null, 'ca'));
});

test('setLang keeps the current language and ignores anything unknown', () => {
  assert.equal(APN.setLang('ca'), 'ca');
  assert.equal(APN.getLang(), 'ca');
  assert.equal(APN.setLang('fr'), 'es');
  assert.equal(APN.getLang(), 'es');
});

test('setLang updates the document language', () => {
  const previous = globalThis.document;
  globalThis.document = { documentElement: { lang: '' } };
  try {
    APN.setLang('ca');
    assert.equal(globalThis.document.documentElement.lang, 'ca');
    APN.setLang('es');
    assert.equal(globalThis.document.documentElement.lang, 'es');
  } finally {
    globalThis.document = previous;
    APN.setLang('es');
  }
});
