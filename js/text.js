// The screen text in Spanish and Catalan, and the language the player chose.
// The questions are not here: each one carries its own language in the bank.
(function () {
  const APN = (globalThis.APN = globalThis.APN || {});

  APN.LANG_KEY = 'apn.lang';
  APN.LANGS = ['es', 'ca'];

  APN.TEXT = {
    es: {
      'title': 'Ayudante de Papá Noel',
      'cover-text': 'Ayuda a Papá Noel a repartir los regalos por España.',
      'start': '¡A repartir!',
      'sound': 'Sonido',
      'language': 'Idioma',
      'switch-to-catalan': 'Cambiar al catalán',
      'switch-to-spanish': 'Cambiar al castellano',
      'express': 'Entregas exprés',
      'next': 'Seguir',
      'result-passed': '¡Nivel superado!',
      'result-failed': 'A Papá Noel le han faltado regalos. ¡Inténtalo otra vez!',
      'stars': '{stars} de {max} estrellas',
      'result-close-one': '¡Casi! Te ha faltado 1 regalo.',
      'result-close-many': 'Te han faltado {n} regalos.',
      'result-perfect': '¡Puntuación perfecta!',
      'result-last-star': 'Última estrella: ¡las {n} entregas exprés ⚡!',
      'result-next-star': 'Siguiente estrella: entrega un regalo más.',
      'result-gifts': 'Has entregado {delivered} de {total} regalos.',
      'result-express': 'Entregas exprés: {n} ⚡',
      'again': 'Jugar otra vez',
      'retry': 'Reintentar',
      'gifts': 'Regalos entregados: {n} ',
      'city': 'Ciudad {n}/{total}: {name}',
      'correct': '¡Correcto! Regalo entregado 🎁',
      'correct-express': '¡Correcto! Entrega exprés ⚡🎁',
      'turbo': '¡Turbo! 3 aciertos seguidos ✨',
      'wrong-prefix': 'La respuesta correcta era: ',
      'waiting': 'Papá Noel da vueltas sobre {city}... ¡piénsalo con calma!',
      'mishap-storm': '¡Tormenta de nieve! El regalo se ha perdido.',
      'mishap-reindeer': '¡Un reno se ha resfriado! El regalo no llega a tiempo.',
      'mishap-drop': '¡El regalo se ha caído del trineo!',
      'sneeze': '¡Achús!',
    },
    ca: {
      'title': 'Ajudant del Pare Noel',
      'cover-text': 'Ajuda el Pare Noel a repartir els regals per Espanya.',
      'start': 'A repartir!',
      'sound': 'So',
      'language': 'Llengua',
      'switch-to-catalan': 'Canviar al català',
      'switch-to-spanish': 'Canviar al castellà',
      'express': 'Lliuraments exprés',
      'next': 'Segueix',
      'result-passed': 'Nivell superat!',
      'result-failed': 'Al Pare Noel li han faltat regals. Torna-ho a provar!',
      'stars': '{stars} de {max} estrelles',
      'result-close-one': "Gairebé! T'ha faltat 1 regal.",
      'result-close-many': "T'han faltat {n} regals.",
      'result-perfect': 'Puntuació perfecta!',
      'result-last-star': 'Última estrella: els {n} lliuraments exprés ⚡!',
      'result-next-star': 'Següent estrella: entrega un regal més.',
      'result-gifts': 'Has entregat {delivered} de {total} regals.',
      'result-express': 'Lliuraments exprés: {n} ⚡',
      'again': 'Torna a jugar',
      'retry': 'Reintenta',
      'gifts': 'Regals entregats: {n} ',
      'city': 'Ciutat {n}/{total}: {name}',
      'correct': 'Correcte! Regal entregat 🎁',
      'correct-express': 'Correcte! Lliurament exprés ⚡🎁',
      'turbo': 'Turbo! 3 encerts seguits ✨',
      'wrong-prefix': 'La resposta correcta era: ',
      'waiting': 'El Pare Noel dona voltes sobre {city}... pensa-ho amb calma!',
      'mishap-storm': "Tempesta de neu! El regal s'ha perdut.",
      'mishap-reindeer': "Un ren s'ha refredat! El regal no arriba a temps.",
      'mishap-drop': 'El regal ha caigut del trineu!',
      'sneeze': 'Atxim!',
    },
  };

  let current = 'es';

  // Catalan for a browser in Catalan, Spanish for everything else.
  APN.defaultLang = function (navigatorLanguage) {
    const tag = typeof navigatorLanguage === 'string' ? navigatorLanguage.toLowerCase() : '';
    return tag.startsWith('ca') ? 'ca' : 'es';
  };

  // The stored choice when it is one of the two languages; otherwise the default.
  APN.readLang = function (storage, navigatorLanguage) {
    let stored = null;
    try {
      stored = storage ? storage.getItem(APN.LANG_KEY) : null;
    } catch (error) {
      stored = null;
    }
    return APN.LANGS.includes(stored) ? stored : APN.defaultLang(navigatorLanguage);
  };

  // A blocked storage only means the choice is not remembered.
  APN.writeLang = function (storage, lang) {
    try {
      if (storage) storage.setItem(APN.LANG_KEY, lang);
    } catch (error) {
      // Not remembered.
    }
  };

  APN.setLang = function (lang) {
    current = APN.LANGS.includes(lang) ? lang : 'es';
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = current;
    }
    return current;
  };

  APN.getLang = function () {
    return current;
  };

  // A missing key is a bug, never a blank line. Placeholders look like {name}.
  APN.t = function (key, params = {}) {
    const text = APN.TEXT[current][key];
    if (text === undefined) {
      throw new Error('Unknown text key "' + key + '"');
    }
    return text.replace(/\{(\w+)\}/g, (whole, name) =>
      Object.hasOwn(params, name) ? String(params[name]) : whole);
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = APN;
  }
})();
