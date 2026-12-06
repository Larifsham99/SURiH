/**
 * LUKISAN KARAKTER SURiH (SVG, Fasa 5)
 * ---------------------------------------------------------------
 * Identiti mengikut lembaran rujukan pemilik produk:
 *  - Hana: ungu, pin bintang kuning pada tudung, paling tinggi (kakak)
 *  - Dina: turquoise, pin bunga putih, paling kecil (bongsu), seluar biru
 *  - Yaya: merah, pin hati, kot merah jambu dengan hati
 *  - Mimi: kucing biru, muncung & perut putih, kolar bintang kuning
 *
 * SYARAT AURAT (wajib, semua pose):
 *  - tudung menutup kepala, leher, bahu dan dada (tiada rambut terdedah)
 *  - lengan panjang; handsock menutup tangan & JARI sepenuhnya
 *  - kot labuh & longgar, seluar panjang
 *
 * Skrin tidak memanggil fail ini terus — gunakan characters/index.js.
 * Semakan visual: /tools/character-sheet.html
 */

const PAL = {
  hana: {
    main: '#7b3fe4', deep: '#5a24b8', light: '#a77cf2', pale: '#e3d5fc',
    coat: '#b98af5', coatDeep: '#8a52e8', pants: '#5b2bb0', glove: '#4a1d9a', shoe: '#7b3fe4', acc: 'star',
  },
  dina: {
    main: '#14b8c4', deep: '#0b8a94', light: '#6fd9e0', pale: '#cdf3f5',
    coat: '#7fdde4', coatDeep: '#22b3be', pants: '#2b6fd6', glove: '#087078', shoe: '#e9f6f7', acc: 'flower',
  },
  yaya: {
    main: '#e8344e', deep: '#b81d36', light: '#f47b8d', pale: '#ffd9df',
    coat: '#ff8aa0', coatDeep: '#e04b67', pants: '#8e1a33', glove: '#94142a', shoe: '#e8344e', acc: 'heart',
  },
};

/** Ketinggian relatif: Hana paling tua (tinggi), Dina paling muda (rendah) */
export const HEIGHT = { hana: 1, yaya: 0.94, dina: 0.84, mimi: 0.62 };

export const GIRL_POSES = ['idle', 'wave', 'point', 'cheer', 'think', 'cheeks'];
export const MIMI_POSES = ['idle', 'wave', 'cheer', 'sleep'];
export const EXPRESSIONS = ['smile', 'joy', 'wow', 'wink'];

/** Ekspresi lalai setiap pose */
const POSE_EXPR = { idle: 'smile', wave: 'smile', point: 'smile', cheer: 'joy', think: 'wow', cheeks: 'joy' };

const INK = '#2b1630';
const SKIN = ['#ffe6d6', '#f9caae', '#eeac8c'];
let uidN = 0;

// ------------------------------------------------------------ aksesori
const STAR = 'M0-14 4.1-4.5 14.3-4.5 6.1 2.2 8.8 12.4 0 6.5-8.8 12.4-6.1 2.2-14.3-4.5-4.1-4.5Z';
function accessory(kind, x, y, s = 1) {
  if (kind === 'star') {
    return `<g transform="translate(${x} ${y}) scale(${0.62 * s}) rotate(-12)">
      <path d="${STAR}" fill="#ffc531" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M-3-5 0-11" stroke="#fff6d0" stroke-width="2.4" stroke-linecap="round"/></g>`;
  }
  if (kind === 'flower') {
    const petals = [0, 72, 144, 216, 288]
      .map((a) => `<ellipse rx="3.8" ry="5.6" transform="rotate(${a}) translate(0 -5.2)" fill="#fff" stroke="#d6eef0" stroke-width=".8"/>`)
      .join('');
    return `<g transform="translate(${x} ${y}) scale(${s})">${petals}<circle r="3.2" fill="#ffc531"/><circle cx="-1" cy="-1" r="1.1" fill="#fff2b8"/></g>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${0.62 * s})">
    <path d="M0 12C-15 2-15-9-7.5-11-3-12 0-8 0-5.5 0-8 3-12 7.5-11 15-9 15 2 0 12Z" fill="#ff5a78" stroke="#fff" stroke-width="3"/>
    <ellipse cx="-5" cy="-5" rx="2.6" ry="1.8" fill="#fff" opacity=".7"/></g>`;
}

// ------------------------------------------------------------ wajah
function eye(cx, cy, id) {
  return `
    <ellipse cx="${cx}" cy="${cy}" rx="6.6" ry="7.4" fill="url(#iris${id})"/>
    <circle cx="${cx + 2.2}" cy="${cy - 2.8}" r="2.7" fill="#fff"/>
    <circle cx="${cx - 2.4}" cy="${cy + 3}" r="1.3" fill="#fff" opacity=".9"/>
    <path d="M${cx - 6.6} ${cy - 3.2}Q${cx} ${cy - 10} ${cx + 6.6} ${cy - 3.2}" stroke="${INK}" stroke-width="1.9" fill="none" stroke-linecap="round"/>`;
}
const happyEye = (cx, cy) =>
  `<path d="M${cx - 6} ${cy + 1}Q${cx} ${cy - 7} ${cx + 6} ${cy + 1}" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;

function face(expr, id) {
  const L = [49, 63];
  const R = [71, 63];
  const eyes = {
    smile: `<g class="eyes">${eye(...L, id) + eye(...R, id)}</g>`,
    wow: `<g class="eyes">${eye(...L, id) + eye(...R, id)}</g>`,
    joy: happyEye(...L) + happyEye(...R),
    wink: eye(...L, id) + happyEye(...R),
  }[expr];
  const mouth = {
    smile: `<path d="M54 74Q60 79.5 66 74" stroke="#a3294a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    wink: `<path d="M53 72.5Q60 81 67 72.5Z" fill="#9c2442" stroke="#9c2442" stroke-width="1.6" stroke-linejoin="round"/><path d="M56 76.6Q60 78.8 64 76.6" stroke="#ff8fa6" stroke-width="2.2" stroke-linecap="round"/>`,
    joy: `<path d="M52 72Q60 84 68 72Z" fill="#9c2442" stroke="#9c2442" stroke-width="1.6" stroke-linejoin="round"/><path d="M55.5 77.6Q60 80.6 64.5 77.6" stroke="#ff8fa6" stroke-width="2.6" stroke-linecap="round"/>`,
    wow: `<ellipse cx="60" cy="76" rx="3.4" ry="4" fill="#9c2442"/>`,
  }[expr];
  return `
    <path d="M45 51q4-2.2 8 0M67 51q4-2.2 8 0" stroke="#a8705c" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".55"/>
    ${eyes}
    <ellipse cx="60" cy="69.4" rx="1.5" ry="1.1" fill="#e9967a"/>
    <ellipse cx="42.5" cy="72" rx="5.2" ry="3.2" fill="#ff8aa4" opacity=".45"/>
    <ellipse cx="77.5" cy="72" rx="5.2" ry="3.2" fill="#ff8aa4" opacity=".45"/>
    ${mouth}`;
}

// ------------------------------------------------------------ lengan
/** Lengan baju (dengan garis luar) + manset + handsock yang menutup jari */
function sleeve(d, p) {
  return `<path d="${d}" stroke="${p.coatDeep}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="${d}" stroke="${p.coat}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
}
/** Tangan bersarung (handsock) — bentuk mitten, tiada kulit/jari terdedah */
function mitt(x, y, rot, p, kind = 'mitt') {
  const finger = kind === 'point'
    ? `<path d="M3 -3.5H14.5a3.3 3.3 0 0 1 0 6.6H3Z" fill="${p.glove}"/>`
    : '';
  const thumb = kind === 'peace'
    ? `<rect x="-3.6" y="-17" width="5.4" height="12" rx="2.7" fill="${p.glove}" transform="rotate(-12)"/><rect x="1.4" y="-16" width="5.4" height="11" rx="2.7" fill="${p.glove}" transform="rotate(12)"/>`
    : `<ellipse cx="-5.6" cy="-2.6" rx="3.3" ry="4.4" fill="${p.glove}" transform="rotate(-25 -5.6 -2.6)"/>`;
  return `<g class="mitt" transform="translate(${x} ${y}) rotate(${rot})">
    ${thumb}${finger}
    <rect x="-7.5" y="-7.5" width="15" height="15.5" rx="7.4" fill="${p.glove}"/>
    <ellipse cx="-2.4" cy="-3.2" rx="3" ry="2" fill="#fff" opacity=".22"/>
    <rect x="-8.6" y="-11.5" width="17.2" height="5" rx="2.5" fill="${p.pale}"/>
  </g>`;
}

/** Lengan mengikut pose. back = dilukis di belakang tudung, front = di hadapan wajah */
function arms(pose, p) {
  const back = [];
  const front = [];
  const downL = () => back.push(sleeve('M35 104 27 138', p), mitt(25.5, 146, 10, p));
  const downR = () => back.push(sleeve('M85 104 93 138', p), mitt(94.5, 146, -10, p));
  switch (pose) {
    case 'cheer':
      back.push(sleeve('M37 104 22 84 14 66', p), mitt(12, 58, 160, p));
      back.push(sleeve('M83 104 98 84 106 66', p), mitt(108, 58, -160, p));
      break;
    case 'wave':
      downL();
      back.push(`<g class="arm-wave">${sleeve('M83 106 100 98 104 74', p)}${mitt(105, 64, 170, p)}</g>`);
      break;
    case 'point':
      downL();
      back.push(sleeve('M83 106 100 98 110 86', p), mitt(114, 82, -48, p, 'point'));
      break;
    case 'think':
      downL();
      back.push(sleeve('M83 106 88 116', p));
      front.push(sleeve('M88 116 82 112 72 98', p), mitt(70, 92, 165, p));
      break;
    case 'cheeks':
      back.push(sleeve('M37 106 36 116', p), sleeve('M83 106 84 116', p));
      front.push(sleeve('M36 116 38 106 40 92', p), mitt(40, 84, 175, p));
      front.push(sleeve('M84 116 82 106 80 92', p), mitt(80, 84, -175, p));
      break;
    default:
      downL();
      downR();
  }
  return { back: back.join(''), front: front.join('') };
}

// ------------------------------------------------------------ gadis
/**
 * @param {'hana'|'dina'|'yaya'} name
 * @param {string} pose  idle|wave|point|cheer|think|cheeks
 * @param {{expr?: string, label?: string}} opts
 */
export function girlSVG(name, pose = 'idle', { expr, label = '' } = {}) {
  const p = PAL[name];
  const id = `${name}${++uidN}`;
  const e = expr || POSE_EXPR[pose] || 'smile';
  const a = arms(pose, p);
  const emblem = name === 'yaya'
    ? accessory('heart', 60, 152, 0.9)
    : name === 'hana' ? accessory('star', 60, 152, 0.7) : accessory('flower', 60, 152, 0.7);
  return `
<svg class="char char-${name} pose-${pose}" viewBox="0 0 120 200" role="img" aria-label="${label || name}">
  <defs>
    <radialGradient id="skin${id}" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="${SKIN[0]}"/><stop offset=".7" stop-color="${SKIN[1]}"/><stop offset="1" stop-color="${SKIN[2]}"/></radialGradient>
    <radialGradient id="hij${id}" cx=".35" cy=".25" r=".85"><stop offset="0" stop-color="${p.light}"/><stop offset=".55" stop-color="${p.main}"/><stop offset="1" stop-color="${p.deep}"/></radialGradient>
    <linearGradient id="coat${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.coat}"/><stop offset="1" stop-color="${p.coatDeep}"/></linearGradient>
    <radialGradient id="iris${id}" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#9a5a34"/><stop offset=".6" stop-color="#5a2e1c"/><stop offset="1" stop-color="#2a130c"/></radialGradient>
  </defs>
  <ellipse class="char-shadow" cx="60" cy="194" rx="36" ry="5" fill="#2b2350" opacity=".14"/>
  <g class="char-body">
    <!-- seluar panjang + kasut -->
    <rect x="42" y="158" width="14" height="28" rx="5" fill="${p.pants}"/>
    <rect x="64" y="158" width="14" height="28" rx="5" fill="${p.pants}"/>
    <path d="M36 190c0-7 4-10 11-10s10 3 10 8v4H38c-1.3 0-2-.8-2-2Z" fill="${p.shoe}" stroke="${p.deep}" stroke-width="1.2"/>
    <path d="M84 190c0-7-4-10-11-10s-10 3-10 8v4h19c1.3 0 2-.8 2-2Z" fill="${p.shoe}" stroke="${p.deep}" stroke-width="1.2"/>
    <rect x="35.6" y="189" width="21.6" height="4.4" rx="2.2" fill="#fff"/>
    <rect x="62.8" y="189" width="21.6" height="4.4" rx="2.2" fill="#fff"/>
    <!-- kot labuh, longgar -->
    <path d="M34 100Q60 94 86 100L102 166Q60 177 18 166Z" fill="url(#coat${id})"/>
    <path d="M60 128V172" stroke="${p.coatDeep}" stroke-width="2" opacity=".55"/>
    <rect x="27" y="136" width="66" height="6" rx="3" fill="${p.deep}" opacity=".85"/>
    <rect x="56" y="135" width="8" height="8" rx="2" fill="#ffc531"/>
    <path d="M24 158Q60 168 96 158" stroke="#fff" stroke-width="1.6" fill="none" opacity=".35"/>
    ${emblem}
    ${a.back}
  </g>
  <g class="char-head">
    <!-- tudung: menutup kepala, leher, bahu & dada -->
    <path d="M26 70C25 90 27 106 33 118Q60 130 87 118C93 106 95 90 94 70Z" fill="url(#hij${id})"/>
    <path d="M36 106Q60 118 84 106" stroke="${p.deep}" stroke-width="1.8" fill="none" opacity=".3"/>
    <circle cx="60" cy="58" r="36" fill="url(#hij${id})"/>
    <ellipse cx="44" cy="34" rx="11" ry="6" fill="#fff" opacity=".22" transform="rotate(-32 44 34)"/>
    <!-- anak tudung membingkai wajah (tiada rambut terdedah) -->
    <ellipse cx="60" cy="64" rx="28.5" ry="27" fill="${p.pale}"/>
    <ellipse cx="60" cy="64.6" rx="25.8" ry="24.4" fill="url(#skin${id})"/>
    <g class="char-face">${face(e, id)}</g>
    ${accessory(p.acc, 31, 36)}
  </g>
  ${a.front}
</svg>`;
}

// ------------------------------------------------------------ Mimi
/** Mimi — kucing biru. pose: idle|wave|cheer|sleep */
export function mimiSVG(pose = 'idle', { label = 'Mimi' } = {}) {
  const id = `mimi${++uidN}`;
  const happy = pose === 'cheer' || pose === 'wave';
  const sleep = pose === 'sleep';
  const eyes = sleep
    ? `<path d="M35 47q8 5 16 0M69 47q8 5 16 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : happy
      ? `<path d="M35 48q8-10 16 0M69 48q8-10 16 0" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
      : `<g class="eyes"><ellipse cx="43" cy="45" rx="10" ry="11" fill="url(#miris${id})"/><ellipse cx="77" cy="45" rx="10" ry="11" fill="url(#miris${id})"/>
         <circle cx="46.5" cy="40" r="4" fill="#fff"/><circle cx="80.5" cy="40" r="4" fill="#fff"/>
         <circle cx="39.5" cy="50" r="1.8" fill="#fff"/><circle cx="73.5" cy="50" r="1.8" fill="#fff"/></g>`;
  const mouth = happy
    ? `<path d="M53 60Q60 71 67 60Z" fill="#9c2442"/><path d="M56.5 64.5Q60 67 63.5 64.5" stroke="#ff8fa6" stroke-width="2" stroke-linecap="round"/>`
    : `<path d="M60 59.5q-4 5.5-8.5 2M60 59.5q4 5.5 8.5 2" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const pawUp = (m) => `${m ? '<g transform="translate(120 0) scale(-1 1)">' : ''}<g class="mimi-paw"><path d="M82 94Q100 86 104 70" stroke="#3466d6" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M82 94Q100 86 104 70" stroke="#5a92f5" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="104.5" cy="66" r="8.5" fill="#eef4ff" stroke="#b9c9ee" stroke-width="1"/><circle cx="101" cy="62.5" r="1.7" fill="#ffb3c6"/><circle cx="105" cy="61" r="1.7" fill="#ffb3c6"/><circle cx="108.6" cy="63.5" r="1.7" fill="#ffb3c6"/></g>${m ? '</g>' : ''}`;
  const paw = pose === 'cheer' ? pawUp(false) + pawUp(true) : pose === 'wave' ? pawUp(false) : '';
  return `
<svg class="char char-mimi mimi-${pose}" viewBox="0 0 120 124" role="img" aria-label="${label}">
  <defs>
    <radialGradient id="mfur${id}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#8db6ff"/><stop offset=".6" stop-color="#5a92f5"/><stop offset="1" stop-color="#3466d6"/></radialGradient>
    <radialGradient id="miris${id}" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#b0703c"/><stop offset=".6" stop-color="#6a3a1e"/><stop offset="1" stop-color="#2a130c"/></radialGradient>
  </defs>
  <ellipse class="char-shadow" cx="60" cy="119" rx="34" ry="5" fill="#2b2350" opacity=".14"/>
  <g class="mimi-tail"><path d="M90 104Q114 100 108 74Q106 66 100 68" stroke="#3d7bf0" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M104 72Q106 68 100 68" stroke="#eef4ff" stroke-width="10" fill="none" stroke-linecap="round"/></g>
  <g class="char-body">
    <ellipse cx="60" cy="96" rx="31" ry="23" fill="url(#mfur${id})"/>
    <ellipse cx="60" cy="101" rx="17" ry="14" fill="#eef4ff"/>
    <ellipse cx="44" cy="116" rx="9.5" ry="6" fill="#eef4ff"/><ellipse cx="76" cy="116" rx="9.5" ry="6" fill="#eef4ff"/>
    <path d="M41 116v3M45 116v3M73 116v3M77 116v3" stroke="#b9c9ee" stroke-width="1.2" stroke-linecap="round"/>
  </g>
  <g class="char-head">
    <path d="M20 42 24 4 52 26ZM100 42 96 4 68 26Z" fill="#4a82ee"/>
    <path d="M27 32 29 13 43 25ZM93 32 91 13 77 25Z" fill="#ffb3c6"/>
    <circle cx="60" cy="48" r="38" fill="url(#mfur${id})"/>
    <path d="M52 12Q56 18 60 12Q64 18 68 12" stroke="#3466d6" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".6"/>
    <ellipse cx="60" cy="61" rx="20" ry="14" fill="#eef4ff"/>
    <ellipse cx="44" cy="26" rx="9" ry="5" fill="#fff" opacity=".25" transform="rotate(-30 44 26)"/>
    ${eyes}
    <ellipse cx="32" cy="58" rx="5.5" ry="3.2" fill="#ff8aa4" opacity=".5"/><ellipse cx="88" cy="58" rx="5.5" ry="3.2" fill="#ff8aa4" opacity=".5"/>
    <path d="M56.5 55.5h7l-3.5 4Z" fill="#ff7a9a"/>
    ${mouth}
    <path d="M30 60H16M30 64 17 68M90 60h14M90 64l13 4" stroke="#2b4fa8" stroke-width="1.2" stroke-linecap="round" opacity=".45"/>
  </g>
  <path d="M38 81q22 10 44 0" stroke="#ffc531" stroke-width="5" fill="none" stroke-linecap="round"/>
  <g transform="translate(60 89) scale(.5)"><path d="${STAR}" fill="#ffc531" stroke="#fff" stroke-width="3"/></g>
  ${paw}
</svg>`;
}
