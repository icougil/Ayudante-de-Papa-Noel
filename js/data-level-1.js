// Level 1 data (Spain): the subjects, the pool of cities and the ring their routes follow.
// The questions live in questions/*.json and are generated into js/questions.js (see README).
(function () {
  const APN = (globalThis.APN = globalThis.APN || {});

  APN.SUBJECTS = [
    'geography', 'history', 'sports', 'culture', 'maths', 'science', 'language', 'english',
    'catalan', 'citizenship'
  ];

  // A city joins a trip once it has this many questions; below it, the city waits in the pool.
  APN.MIN_CITY_QUESTIONS = 6;

  const WINDOW_COLOR = '#ffe08a';

  APN.LEVELS = [
    {
      id: 1,
      name: 'España',
      // The pool, in ring order. `art` is the landmark's 100×120 SVG content.
      stops: [
        {
          id: 'barcelona',
          name: 'Barcelona',
          landmark: 'Sagrada Família',
          art:
            '<path d="M8 120V62l6-40 6 40v58zM27 120V46l7-44 7 44v74zM59 120V46l7-44 7 44v74zM80 120V62l6-40 6 40v58z" fill="#c9a66b"/>' +
            '<rect x="38" y="72" width="24" height="48" fill="#b08a52"/>' +
            '<path d="M44 120V98a6 6 0 0 1 12 0v22z" fill="#5a3d1e"/>' +
            '<circle cx="34" cy="60" r="2.5" fill="' + WINDOW_COLOR + '"/><circle cx="66" cy="60" r="2.5" fill="' + WINDOW_COLOR + '"/>' +
            '<circle cx="50" cy="84" r="4" fill="' + WINDOW_COLOR + '"/>',
        },
        {
          id: 'zaragoza',
          name: 'Zaragoza',
          landmark: 'Basílica del Pilar',
          art:
            '<path d="M4 120V40l5-12 5 12v80zM26 120V34l5-12 5 12v86zM64 120V34l5-12 5 12v86zM86 120V40l5-12 5 12v80z" fill="#c98f5f"/>' +
            '<rect x="6" y="80" width="88" height="40" fill="#d9a777"/>' +
            '<path d="M34 80a16 16 0 0 1 32 0z" fill="#4f8f8a"/><rect x="48" y="56" width="4" height="10" fill="#4f8f8a"/>' +
            '<path d="M14 80a6 6 0 0 1 12 0zM74 80a6 6 0 0 1 12 0z" fill="#4f8f8a"/>' +
            '<rect x="18" y="94" width="8" height="12" fill="' + WINDOW_COLOR + '"/><rect x="46" y="94" width="8" height="26" fill="#5a3d1e"/>' +
            '<rect x="74" y="94" width="8" height="12" fill="' + WINDOW_COLOR + '"/>',
        },
        {
          id: 'bilbao',
          name: 'Bilbao',
          landmark: 'Museo Guggenheim',
          art:
            '<path d="M2 120V92q12-34 30-14 6-40 26-22 8-24 22-6 12 6 18 30v40z" fill="#c8d0d8"/>' +
            '<path d="M32 78q8 14 4 42H20zM58 56q12 26 6 64H48zM80 50q8 30 2 70H70z" fill="#a9b4c0"/>' +
            '<path d="M2 120V100h96v20z" fill="#8d99a8"/>' +
            '<rect x="10" y="106" width="16" height="6" fill="' + WINDOW_COLOR + '"/><rect x="40" y="106" width="16" height="6" fill="' + WINDOW_COLOR + '"/>',
        },
        {
          id: 'a-coruna',
          name: 'A Coruña',
          landmark: 'Torre de Hércules',
          art:
            '<path d="M0 120V102h100v18z" fill="#2f6f8f"/>' +
            '<path d="M2 102q12-8 24 0v18H2zM74 102q12-8 24 0v18H74z" fill="#8f887c"/>' +
            '<path d="M38 120V42h24v78z" fill="#c9c3b0"/>' +
            '<path d="M38 54h24M38 78h24M38 102h24" stroke="#a9a291" stroke-width="4"/>' +
            '<rect x="40" y="22" width="20" height="20" fill="#b8b0a6"/>' +
            '<path d="M38 22h24l-4-8H42z" fill="#8f887c"/>' +
            '<circle cx="50" cy="30" r="5" fill="' + WINDOW_COLOR + '"/>',
        },
        {
          id: 'santiago',
          name: 'Santiago de Compostela',
          landmark: 'Catedral de Santiago',
          art:
            '<path d="M10 120V34h22v86zM68 120V34h22v86z" fill="#b9b3a0"/>' +
            '<path d="M10 34 21 6l11 28zM68 34 79 6l11 28z" fill="#9c957f"/>' +
            '<path d="M32 120V56h36v64z" fill="#c9c3b0"/><path d="M32 56 50 28l18 28z" fill="#aaa38d"/>' +
            '<path d="M43 120V96a7 7 0 0 1 14 0v24z" fill="#5a3d1e"/>' +
            '<circle cx="50" cy="70" r="6" fill="' + WINDOW_COLOR + '"/>' +
            '<rect x="17" y="50" width="8" height="12" fill="' + WINDOW_COLOR + '"/><rect x="75" y="50" width="8" height="12" fill="' + WINDOW_COLOR + '"/>',
        },
        {
          id: 'madrid',
          name: 'Madrid',
          landmark: 'Puerta de Alcalá',
          art:
            '<rect x="4" y="62" width="92" height="58" fill="#d8cdbb"/>' +
            '<rect x="32" y="48" width="36" height="16" fill="#c7bba6"/>' +
            '<path d="M32 48 50 38l18 10z" fill="#b8ab94"/>' +
            '<rect x="2" y="58" width="96" height="6" fill="#b8ab94"/>' +
            '<path d="M38 120V90a12 12 0 0 1 24 0v30zM12 120V98a8 8 0 0 1 16 0v22zM72 120V98a8 8 0 0 1 16 0v22z" fill="#27365a"/>',
        },
        {
          id: 'sevilla',
          name: 'Sevilla',
          landmark: 'La Giralda',
          art:
            '<rect x="36" y="40" width="28" height="80" fill="#d9a066"/>' +
            '<rect x="41" y="24" width="18" height="16" fill="#e3b27c"/>' +
            '<rect x="45" y="12" width="10" height="12" fill="#e3b27c"/>' +
            '<path d="M44 12 50 2l6 10z" fill="#8a6a3a"/>' +
            '<rect x="34" y="38" width="32" height="4" fill="#b98250"/>' +
            '<rect x="46" y="50" width="8" height="10" fill="' + WINDOW_COLOR + '"/><rect x="46" y="70" width="8" height="10" fill="' + WINDOW_COLOR + '"/>' +
            '<rect x="46" y="90" width="8" height="10" fill="' + WINDOW_COLOR + '"/><rect x="46" y="28" width="8" height="8" fill="#27365a"/>',
        },
        {
          id: 'granada',
          name: 'Granada',
          landmark: 'La Alhambra',
          art:
            '<rect x="4" y="70" width="92" height="50" fill="#b5613f"/>' +
            '<rect x="4" y="60" width="92" height="12" fill="#9c4f34"/>' +
            '<path d="M8 60h8v-7H8zM24 60h8v-7h-8zM40 60h8v-7h-8zM56 60h8v-7h-8zM72 60h8v-7h-8zM88 60h8v-7h-8z" fill="#9c4f34"/>' +
            '<rect x="10" y="36" width="22" height="30" fill="#a8624a"/>' +
            '<rect x="68" y="36" width="22" height="30" fill="#a8624a"/>' +
            '<path d="M10 36h6v-7h-6zM24 36h8v-7h-8zM68 36h8v-7h-8zM82 36h6v-7h-6z" fill="#a8624a"/>' +
            '<path d="M41 120V94a9 9 0 0 1 18 0v26z" fill="#5a3d1e"/>' +
            '<circle cx="50" cy="80" r="5" fill="' + WINDOW_COLOR + '"/>' +
            '<rect x="16" y="74" width="8" height="10" fill="' + WINDOW_COLOR + '"/>' +
            '<rect x="76" y="74" width="8" height="10" fill="' + WINDOW_COLOR + '"/>',
        },
        {
          id: 'valencia',
          name: 'Valencia',
          landmark: 'Ciudad de las Artes y las Ciencias',
          art:
            '<path d="M0 120V104h100v16z" fill="#2f6f8f"/>' +
            '<path d="M0 112q14-5 28 0t28 0 20 0 24 0v8H0z" fill="#3f86a5"/>' +
            '<path d="M40 104q10-52 56-58v58z" fill="#dbe7ef"/>' +
            '<path d="M2 104q14-58 60-72v72z" fill="#f2f7fa"/>' +
            '<path d="M10 104 9 83M10 104 18 65M10 104 30 50M10 104 45 39" stroke="#c7d6e0" stroke-width="2"/>' +
            '<ellipse cx="82" cy="88" rx="14" ry="8" fill="#e6eef5"/>' +
            '<ellipse cx="82" cy="88" rx="6" ry="4" fill="#27365a"/>' +
            '<circle cx="80" cy="86" r="1.6" fill="#f4f8ff"/>' +
            '<rect x="14" y="94" width="10" height="5" rx="2" fill="' + WINDOW_COLOR + '"/>' +
            '<rect x="34" y="88" width="10" height="5" rx="2" fill="' + WINDOW_COLOR + '"/>',
        },
        {
          id: 'tenerife',
          name: 'Tenerife',
          landmark: 'El Teide',
          art:
            '<path d="M0 120V98h100v22z" fill="#2f6f8f"/>' +
            '<path d="M0 108q14-6 28 0t28 0 20 0 24 0v12H0z" fill="#3f86a5"/>' +
            '<path d="M4 98 36 28q10-14 24-2l36 72z" fill="#7a5a4a"/>' +
            '<path d="M34 32q10-14 22-4l10 20q-22-9-40 0z" fill="#f4f8ff"/>' +
            '<path d="M28 98 42 64l8 34zM62 98 54 74l-4 24z" fill="#5e4438"/>',
        },
      ],
      // The geographic order of the pool, from the first stop to the last. A route keeps this
      // order, so it never jumps back and forth on the map. Barcelona is first; Tenerife, off the
      // mainland, is last.
      ring: [
        'barcelona', 'zaragoza', 'bilbao', 'a-coruna', 'santiago', 'madrid', 'sevilla', 'granada',
        'valencia', 'tenerife'
      ],
    },
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = APN;
  }
})();
