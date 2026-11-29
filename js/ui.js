// UI: draws the scene, moves it and wires the logic (game-logic.js) to the page.
(function () {
  const APN = globalThis.APN;
  const $ = (id) => document.getElementById(id);

  const AGE = 11;
  const DISTANCE = 1800; // pixels of scenery between take-off and the city
  const NOTICE_SECONDS = 2.5; // how long the success message stays before moving on by itself
  const BOOST_SECONDS = 1.5; // at most, how long it takes to reach the city after a correct answer
  const SANTA_X = 0.28; // Santa's position, as a fraction of the scene width
  const PROPS = ['🌲', '🌲', '🎄', '🏠', '🏡', '⛄', '🌲'];

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const level = APN.LEVELS[0]; // the pool of cities; each game draws a route from it

  const el = {
    screens: ['screen-start', 'screen-trip', 'screen-result'].map($),
    scene: $('scene'),
    world: $('world'),
    santa: $('santa'),
    effects: $('effects'),
    hillsFar: $('hills-far'),
    hillsNear: $('hills-near'),
    fill: $('distance-fill'),
    gifts: $('scoreboard-gifts'),
    express: $('scoreboard-express'),
    city: $('scoreboard-city'),
    prompt: $('prompt'),
    options: $('options'),
    notice: $('notice'),
    next: $('button-next'),
  };

  // UI state.
  // phase: 'idle' | 'flying' | 'circling' (over the city, waiting for an answer) | 'boosting'
  //               | 'notice' (success message) | 'miss' (wrong answer, waiting for "Seguir")
  let phase = 'idle';
  let state = null; // game state (game-logic)
  let route = null; // the six stops of this trip (game-logic pickRoute)
  let leg = 0; // index of the city Santa is flying to
  let question = null; // this leg's question (options already shuffled)
  let x = 0; // how much near scenery has scrolled by
  let backdrop = 0; // how much far scenery has scrolled by (never stops)
  let cityX = 0; // where this leg's city sits in the scenery
  let speed = 0;
  let boost = 0;
  let turboNext = false;
  let pending = null; // correct-answer result waiting until Santa reaches the city
  let noticeSeconds = 0;
  let nextPropX = 0;
  let sceneWidth = 0;
  let lastTime = null;
  let loopRunning = false;

  // ---------- Drawings ----------

  const SLEIGH_SVG =
    '<svg viewBox="0 0 104 58" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M6 14h10v18h58c8 0 14-6 14-14V8h10v14c0 14-10 24-24 24H22C12 46 6 40 6 30z" fill="#d62839"/>' +
    '<path d="M6 14h10v6H6zM88 8h10v6H88z" fill="#f6c445"/>' +
    '<path d="M4 54h82c8 0 14-4 16-10" fill="none" stroke="#f6c445" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M24 46v8M70 46v8" stroke="#f6c445" stroke-width="4"/></svg>';

  function santaHTML() {
    return (
      '<div class="santa-body">' +
      '<span class="santa-trail">✨✨✨</span>' +
      '<span class="santa-sack">🎁</span>' +
      '<span class="santa-person">🎅</span>' +
      '<span class="santa-sleigh">' + SLEIGH_SVG + '</span>' +
      '<span class="santa-reins"></span>' +
      '<span class="santa-reindeer">🦌</span>' +
      '<span class="santa-bubble">' + APN.t('sneeze') + '</span>' +
      '</div>'
    );
  }

  const HOUSE_SVG =
    '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">' +
    '<rect x="48" y="10" width="16" height="30" fill="#7a3b28"/>' +
    '<rect x="45" y="6" width="22" height="7" rx="3" fill="#f4f8ff"/>' +
    '<rect x="10" y="42" width="60" height="38" fill="#b5613f"/>' +
    '<path d="M2 46 40 16l38 30z" fill="#8f2d2d"/>' +
    '<path d="M2 46 40 16l38 30-6 0L40 24 8 46z" fill="#f4f8ff"/>' +
    '<rect x="18" y="52" width="14" height="14" fill="#ffe08a"/>' +
    '<rect x="44" y="56" width="14" height="24" fill="#5a3d1e"/></svg>';

  function cityHTML(stop) {
    return (
      '<div class="city-house">' + HOUSE_SVG + '</div>' +
      '<div class="city-landmark"><svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg">' +
      stop.art + '</svg></div>' +
      '<div class="city-sign"><span></span></div>'
    );
  }

  // ---------- Screens ----------

  function showScreen(id) {
    for (const screen of el.screens) {
      screen.hidden = screen.id !== id;
    }
    window.scrollTo(0, 0);
  }

  // The text under the stars; the star rule itself lives in APN.result, this only picks a text.
  function resultLineText(r) {
    if (!r.passed) {
      return r.missing === 1
        ? APN.t('result-close-one')
        : APN.t('result-close-many', { n: r.missing });
    }
    if (r.stars === r.maxStars) return APN.t('result-perfect');
    if (r.stars === r.maxStars - 1) {
      return APN.t('result-last-star', { n: APN.EXPRESS_FOR_FIFTH_STAR });
    }
    return APN.t('result-next-star');
  }

  // Every string of the result screen. Safe to call again when the language changes.
  function renderResult() {
    const r = APN.result(state);
    $('result-title').textContent = r.passed ? APN.t('result-passed') : APN.t('result-failed');
    const stars = $('result-stars');
    stars.textContent = '⭐'.repeat(r.stars) + '☆'.repeat(r.maxStars - r.stars);
    stars.setAttribute('aria-label', APN.t('stars', { stars: r.stars, max: r.maxStars }));
    $('result-next-star').textContent = resultLineText(r);
    $('result-gifts').textContent = APN.t('result-gifts', { delivered: r.delivered, total: r.total });
    $('result-express').textContent = APN.t('result-express', { n: r.express });
    $('button-again').textContent = r.passed ? APN.t('again') : APN.t('retry');
  }

  function showResult() {
    phase = 'idle';
    const r = APN.result(state);
    APN.sound.stopMusic();
    APN.sound.play(r.passed ? 'pass' : 'notPassed');
    renderResult();
    showScreen('screen-result');
    $('button-again').focus({ preventScroll: true });
  }

  // ---------- Game ----------

  // The browser's storage, or null when it is blocked: the game then just remembers nothing.
  function storage() {
    try {
      return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch (error) {
      return null;
    }
  }

  function startGame() {
    // Options are shuffled when the game is created, so the logic and the screen share one order.
    const seenIds = APN.loadSeen(storage(), APN.QUESTIONS);
    route = APN.pickRoute(level, APN.QUESTIONS, AGE, Math.random);
    const picked = APN.pickQuestions(route, APN.QUESTIONS, AGE, Math.random, seenIds);
    state = APN.createGame(picked.map((q) => APN.shuffleOptions(q, Math.random)));
    leg = 0;
    turboNext = false;
    pending = null;
    x = 0;
    backdrop = 0;
    nextPropX = 0;
    el.world.textContent = '';
    el.effects.textContent = '';
    showScreen('screen-trip');
    measure();
    APN.sound.play('takeOff');
    APN.sound.startMusic(APN.TAKE_OFF_SECONDS);
    startLeg();
    if (!loopRunning) {
      loopRunning = true;
      lastTime = null;
      requestAnimationFrame(loop);
    }
  }

  function startLeg() {
    const stop = route.stops[leg];
    const seconds = turboNext ? APN.TURBO_FLIGHT_SECONDS : APN.FLIGHT_SECONDS;
    speed = DISTANCE / seconds;
    cityX = x + sceneWidth * SANTA_X + DISTANCE;

    const city = document.createElement('div');
    city.className = 'city';
    city.dataset.x = String(cityX);
    city.style.left = cityX + 'px';
    city.innerHTML = cityHTML(stop);
    city.querySelector('.city-sign span').textContent = stop.name;
    el.world.appendChild(city);

    APN.sound.setTurbo(turboNext);
    el.santa.classList.toggle('turbo', turboNext);
    el.santa.classList.remove('circling', 'sneezing');
    el.effects.textContent = '';

    question = state.questions[leg];
    APN.recordSeen(storage(), question.id);
    renderQuestion();
    renderScoreboard();
    phase = 'flying';
  }

  function renderScoreboard() {
    el.gifts.textContent = APN.t('gifts', { n: state.delivered }) + '🎁'.repeat(state.delivered);
    el.express.textContent = '⚡ ' + state.express;
    el.city.textContent = APN.t('city', {
      n: leg + 1,
      total: route.stops.length,
      name: route.stops[leg].name,
    });
  }

  function renderQuestion() {
    el.prompt.textContent = '';
    appendParts(el.prompt, APN.splitSpanish(question.prompt));
    el.prompt.lang = question.lang;
    el.options.lang = question.lang;
    el.options.textContent = '';
    question.options.forEach((text, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'option';
      button.textContent = text;
      button.addEventListener('click', () => onAnswer(i));
      el.options.appendChild(button);
    });
    el.notice.textContent = '';
    el.next.hidden = true;
    window.scrollTo(0, 0); // a wrong answer may have scrolled down to "Seguir"
    el.options.firstChild.focus({ preventScroll: true });
  }

  // Parts are plain strings or [text, lang] pairs, so one element can mix languages.
  function appendParts(parent, parts) {
    for (const part of parts) {
      if (Array.isArray(part)) {
        const span = document.createElement('span');
        span.lang = part[1];
        span.textContent = part[0];
        parent.appendChild(span);
      } else {
        parent.append(part);
      }
    }
  }

  // Each line is [class, text] or [class, text, lang] for text that is not in Spanish;
  // text is a string or a list of parts (see appendParts).
  function notify(lines) {
    el.notice.textContent = '';
    for (const [cls, text, lang] of lines) {
      const p = document.createElement('p');
      p.className = cls;
      if (lang) {
        p.lang = lang;
      }
      if (Array.isArray(text)) {
        appendParts(p, text);
      } else {
        p.textContent = text;
      }
      el.notice.appendChild(p);
    }
  }

  function onAnswer(i) {
    if (phase !== 'flying' && phase !== 'circling') {
      return; // already answered: a double click must not count twice
    }
    APN.sound.play('tap');
    const beforeArrival = phase === 'flying';
    const r = APN.answer(state, i, beforeArrival);
    state = r.state;
    turboNext = r.turbo;

    const buttons = el.options.children;
    for (let j = 0; j < buttons.length; j++) {
      buttons[j].disabled = true;
      if (j === question.correct) {
        buttons[j].classList.add('correct');
      } else if (j === i) {
        buttons[j].classList.add('wrong');
      }
    }
    el.santa.classList.remove('circling');

    if (r.correct) {
      if (beforeArrival && !reducedMotion.matches) {
        const remaining = cityX - sceneWidth * SANTA_X - x;
        boost = Math.max(speed, remaining / BOOST_SECONDS);
        pending = r;
        el.notice.textContent = '';
        phase = 'boosting';
      } else {
        x = cityX - sceneWidth * SANTA_X;
        deliver(r);
      }
    } else {
      fail();
    }
  }

  function deliver(r) {
    pending = null;
    // The gift falls inside the scenery, onto the chimney, and scrolls along with it.
    for (const [cls, text] of [['gift-delivered', '🎁'], ['spark', '✨']]) {
      const span = document.createElement('span');
      span.className = cls;
      span.textContent = text;
      span.dataset.x = String(cityX);
      span.style.left = cityX + 'px';
      span.style.setProperty('--fall-from', Math.round(el.scene.clientHeight * 0.55) + 'px');
      el.world.appendChild(span);
    }
    APN.sound.play(r.express ? 'express' : 'deliver');
    if (r.turbo) {
      APN.sound.play('turbo', APN.TURBO_SOUND_DELAY_SECONDS);
    }
    renderScoreboard();
    const lines = [['notice-good', APN.t(r.express ? 'correct-express' : 'correct')]];
    if (r.turbo) {
      lines.push(['notice-turbo', APN.t('turbo')]);
    }
    notify(lines);
    noticeSeconds = NOTICE_SECONDS;
    phase = 'notice';
  }

  function fail() {
    const mishap = APN.pickMishap(Math.random);
    APN.sound.play(mishap.id);
    if (mishap.id === 'storm') {
      for (let n = 0; n < 16; n++) {
        const flake = effect('flake', '❄️');
        flake.style.left = Math.round(Math.random() * 110) + '%';
        flake.style.animationDelay = (-Math.random() * 2.2).toFixed(2) + 's';
      }
    } else if (mishap.id === 'reindeer') {
      el.santa.classList.add('sneezing');
    } else {
      effect('gift-lost', '🎁');
    }
    notify([
      ['notice-bad', mishap.emoji + ' ' + APN.t('mishap-' + mishap.id)],
      ['notice-normal', [APN.t('wrong-prefix'), [question.options[question.correct], question.lang], '.']],
      ['notice-normal', APN.splitSpanish(question.explanation), question.lang],
    ]);
    el.next.hidden = false;
    el.next.focus({ preventScroll: true });
    // On a short screen the explanation pushes "Seguir" below the fold: bring it into view.
    el.next.scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    phase = 'miss';
  }

  function effect(cls, text) {
    const span = document.createElement('span');
    span.className = cls;
    span.textContent = text;
    el.effects.appendChild(span);
    return span;
  }

  function nextStep() {
    if (state.finished) {
      showResult();
    } else {
      leg += 1;
      startLeg();
    }
  }

  function onNext() {
    if (phase !== 'miss') {
      return; // a double click on "Seguir" must not skip two cities
    }
    APN.sound.play('tap');
    phase = 'idle';
    nextStep();
  }

  // ---------- Movement ----------

  function measure() {
    sceneWidth = el.scene.clientWidth || 600;
  }

  function advance(dt) {
    backdrop += speed * dt;
    const arrival = cityX - sceneWidth * SANTA_X;

    if (phase === 'flying') {
      x += speed * dt;
      if (x >= arrival) {
        x = arrival;
        phase = 'circling';
        APN.sound.play('arrive');
        el.santa.classList.add('circling');
        notify([[
          'notice-waiting',
          APN.t('waiting', { city: route.stops[leg].name }),
        ]]);
      }
    } else if (phase === 'boosting') {
      x += boost * dt;
      if (x >= arrival) {
        x = arrival;
        deliver(pending);
      }
    } else if (phase === 'notice') {
      x += speed * dt;
      noticeSeconds -= dt;
      if (noticeSeconds <= 0) {
        phase = 'idle';
        nextStep();
      }
    } else if (phase === 'miss') {
      x += speed * dt;
    }
  }

  function populateProps(visibleX) {
    nextPropX = Math.max(nextPropX, visibleX - 100);
    while (nextPropX < visibleX + sceneWidth + 200) {
      const farFromCity = nextPropX < cityX - 130 || nextPropX > cityX + 230;
      if (farFromCity) {
        const d = document.createElement('span');
        const emoji = PROPS[Math.floor(Math.random() * PROPS.length)];
        d.className = 'prop' + (emoji === '🏠' || emoji === '🏡' ? ' big' : '');
        d.textContent = emoji;
        d.dataset.x = String(nextPropX);
        d.style.left = nextPropX + 'px';
        el.world.appendChild(d);
      }
      nextPropX += 110 + Math.random() * 170;
    }
    // Anything left far behind is removed.
    for (const child of Array.from(el.world.children)) {
      if (Number(child.dataset.x) < visibleX - 400) {
        child.remove();
      }
    }
  }

  function render() {
    const arrival = cityX - sceneWidth * SANTA_X;
    // With reduced motion the scenery does not scroll: the city is shown under the sleigh right away.
    const visibleX = reducedMotion.matches ? arrival : x;
    populateProps(visibleX);
    el.world.style.transform = 'translate3d(' + -visibleX.toFixed(1) + 'px,0,0)';
    if (!reducedMotion.matches) {
      el.hillsFar.style.backgroundPositionX = (-backdrop * 0.12).toFixed(1) + 'px';
      el.hillsNear.style.backgroundPositionX = (-backdrop * 0.3).toFixed(1) + 'px';
    }
    const progress = Math.max(0, Math.min(1, 1 - (arrival - x) / DISTANCE));
    el.fill.style.width = (progress * 100).toFixed(1) + '%';
  }

  function loop(time) {
    if ($('screen-trip').hidden) {
      loopRunning = false;
      return;
    }
    // Time between frames is capped: if the tab was in the background, the leg resumes
    // where it was instead of jumping ahead.
    const dt = lastTime === null ? 0 : Math.min(0.1, (time - lastTime) / 1000);
    lastTime = time;
    advance(dt);
    if (!$('screen-trip').hidden) {
      render();
    }
    requestAnimationFrame(loop);
  }

  // ---------- Sound switch ----------

  const soundToggles = Array.from(document.querySelectorAll('.sound-toggle'));

  function renderSoundToggles() {
    const on = APN.sound.isOn();
    for (const button of soundToggles) {
      button.textContent = on ? '🔊' : '🔇';
      button.setAttribute('aria-pressed', String(on));
    }
  }

  function onSoundToggle() {
    const on = APN.sound.toggle();
    renderSoundToggles();
    if (on && !$('screen-trip').hidden) {
      APN.sound.startMusic(0);
    }
  }

  // ---------- Language switch ----------

  const langToggles = Array.from(document.querySelectorAll('.lang-toggle'));

  // Every fixed string of the page, in the current language.
  function applyText() {
    document.title = APN.t('title');
    $('cover-title').textContent = APN.t('title');
    $('cover-text').textContent = APN.t('cover-text');
    $('button-start').textContent = APN.t('start');
    el.next.textContent = APN.t('next');
    el.express.title = APN.t('express');
    for (const button of soundToggles) {
      button.setAttribute('aria-label', APN.t('sound'));
    }
    const toCatalan = APN.getLang() === 'es';
    for (const button of langToggles) {
      button.textContent = toCatalan ? 'CA' : 'ES';
      button.setAttribute('aria-label', APN.t(toCatalan ? 'switch-to-catalan' : 'switch-to-spanish'));
      button.title = button.getAttribute('aria-label');
    }
  }

  function onLangToggle() {
    APN.setLang(APN.getLang() === 'es' ? 'ca' : 'es');
    APN.writeLang(storage(), APN.getLang());
    applyText();
    if (!$('screen-result').hidden) {
      renderResult();
    }
  }

  // ---------- Start-up ----------

  // The deploy job writes "YYYY-MM-DD HH:MM · commit" into the version meta tag; opened from the
  // repository it is empty and nothing is shown.
  function showVersion() {
    const meta = document.querySelector('meta[name="version"]');
    const version = meta ? meta.content.trim() : '';
    if (!version) return;
    console.info('Ayudante de Papá Noel · versión ' + version);
    $('version').textContent = version.replace(/ \d{2}:\d{2}/, '');
    $('version').hidden = false;
  }

  APN.setLang(APN.readLang(storage(), typeof navigator !== 'undefined' ? navigator.language : ''));
  applyText();
  $('cover-sleigh').innerHTML = santaHTML();
  el.santa.innerHTML = santaHTML();
  $('button-start').addEventListener('click', startGame);
  $('button-again').addEventListener('click', startGame);
  el.next.addEventListener('click', onNext);
  for (const button of soundToggles) {
    button.addEventListener('click', onSoundToggle);
  }
  for (const button of langToggles) {
    button.addEventListener('click', onLangToggle);
  }
  renderSoundToggles();
  showVersion();
  window.addEventListener('resize', measure);
  showScreen('screen-start');
})();
