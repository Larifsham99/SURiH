/**
 * Surih & Hidupkan — lukisan SVG berkod + animasi CSS pendek (≤ 3 s).
 * Keadaan akhir = keadaan tanpa animasi, jadi ketuk untuk langkau
 * (atau prefers-reduced-motion) terus tunjuk hasil akhir.
 * Tiada bunyi baharu (elak audio bertindih).
 */
import './alive.css';
import { PATHS } from '../content/modules.js';

const SUN = '#ffc531', SUN_DEEP = '#d99a00', INK = '#2b2350';

const eyes = (x, y, gap, r = 3.4) => `
  <circle cx="${x - gap}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + gap}" cy="${y}" r="${r}" fill="${INK}"/>
  <circle cx="${x - gap + 1.1}" cy="${y - 1.2}" r="${r * 0.36}" fill="#fff"/><circle cx="${x + gap + 1.1}" cy="${y - 1.2}" r="${r * 0.36}" fill="#fff"/>`;
const smile = (x, y, w = 5) => `<path d="M${x - w} ${y}q${w} ${w * 0.8} ${w * 2} 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
const ground = `<ellipse cx="100" cy="146" rx="78" ry="12" fill="#7fd09a"/><ellipse cx="100" cy="142" rx="78" ry="9" fill="#9be3af"/>`;

const ART = {
  // Arnab muncul dari belakang busut, kemudian melompat
  arnab: () => `${ground}
    <g class="al-rise"><g class="al-hop">
      <ellipse cx="100" cy="141" rx="26" ry="4" fill="#000" opacity=".12"/>
      <g class="al-ear-l"><ellipse cx="88" cy="58" rx="7.5" ry="24" fill="#f6f1ea"/><ellipse cx="88" cy="60" rx="3.6" ry="17" fill="#ffc6d6"/></g>
      <g class="al-ear-r"><ellipse cx="112" cy="58" rx="7.5" ry="24" fill="#f6f1ea"/><ellipse cx="112" cy="60" rx="3.6" ry="17" fill="#ffc6d6"/></g>
      <ellipse cx="100" cy="120" rx="27" ry="22" fill="#f6f1ea"/>
      <circle cx="100" cy="92" r="21" fill="#f6f1ea"/>
      ${eyes(100, 90, 8)}<circle cx="100" cy="97" r="2.6" fill="#ff8fab"/>${smile(97, 100, 3)}
      <circle cx="86" cy="98" r="4" fill="#ffb3c7" opacity=".7"/><circle cx="114" cy="98" r="4" fill="#ffb3c7" opacity=".7"/>
      <ellipse cx="88" cy="140" rx="9" ry="5" fill="#fff"/><ellipse cx="112" cy="140" rx="9" ry="5" fill="#fff"/>
    </g></g>`,

  // Bunga tumbuh dari tanah dan mekar (ganjaran misi)
  bunga: () => `${ground}
    ${[[62, 0, '#ff7aa8'], [100, 1, '#7b3fe4'], [138, 2, '#e8344e']].map(([x, k, c]) => `
    <g class="al-grow" style="--k:${k};transform-origin:${x}px 142px">
      <path d="M${x} 142V96" stroke="#2f9a52" stroke-width="4" stroke-linecap="round"/>
      <path d="M${x} 124q-14-4-16-14 12 0 16 10z" fill="#4cc36b"/>
      ${[0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${86}" r="9" fill="${c}" transform="rotate(${a} ${x} 96)"/>`).join('')}
      <circle cx="${x}" cy="96" r="7" fill="${SUN}"/>
    </g>`).join('')}`,

  // Rumah muncul (ganjaran misi Hana): tiang, bumbung segi tiga, tingkap segi empat
  rumah: () => `${ground}
    <g class="al-rise">
      <rect x="62" y="84" width="76" height="58" rx="4" fill="#fff" stroke="#7b3fe4" stroke-width="3"/>
      <path d="M52 88 100 46 148 88z" fill="#e8344e" stroke="#b81d36" stroke-width="3" stroke-linejoin="round"/>
      <rect x="72" y="96" width="22" height="22" rx="3" fill="#bfe6ff" stroke="#7b3fe4" stroke-width="2.5"/>
      <path d="M83 96v22M72 107h22" stroke="#7b3fe4" stroke-width="2"/>
      <rect x="106" y="104" width="22" height="38" rx="10" fill="#ffc531" stroke="#d99a00" stroke-width="2.5"/>
      <circle cx="122" cy="124" r="2" fill="#2b2350"/>
    </g>`,

  // Rama-rama terbang berpusing, kepak mengibas
  ramarama: () => `
    <g class="al-fly"><g transform="translate(100 78)">
      <g class="al-wing al-wing-l"><path d="M-2 -2C-30 -34 -46 -10 -32 4-46 18-24 34-2 8z" fill="#ff7aa8"/><circle cx="-24" cy="-10" r="5" fill="${SUN}"/><circle cx="-20" cy="14" r="3.6" fill="#fff" opacity=".8"/></g>
      <g class="al-wing al-wing-r"><path d="M2 -2C30 -34 46 -10 32 4 46 18 24 34 2 8z" fill="#ff7aa8"/><circle cx="24" cy="-10" r="5" fill="${SUN}"/><circle cx="20" cy="14" r="3.6" fill="#fff" opacity=".8"/></g>
      <ellipse rx="4.5" ry="17" cy="4" fill="#5a24b8"/><circle cy="-15" r="6.5" fill="#5a24b8"/>
      ${eyes(0, -16, 2.6, 1.9)}
      <path d="M-2 -21q-6-10-10-9M2 -21q6-10 10-9" fill="none" stroke="#5a24b8" stroke-width="1.6" stroke-linecap="round"/>
    </g></g>`,

  // Belon naik satu demi satu, setiap satu berlabel nombor kiraan
  belon: ({ count = 3 }) => {
    const cols = ['#e8344e', '#7b3fe4', '#14b8c4', '#ffc531', '#ff7aa8'];
    const step = 150 / (count + 1);
    return Array.from({ length: count }, (_, k) => {
      const x = 25 + step * (k + 1), y = 56 + (k % 2) * 10;
      return `<g class="al-balloon" style="--k:${k}"><g class="al-sway">
        <path d="M${x} ${y + 28}q-5 18 3 34" fill="none" stroke="${INK}" stroke-opacity=".45" stroke-width="1.4"/>
        <ellipse cx="${x}" cy="${y}" rx="20" ry="24" fill="${cols[k % cols.length]}"/>
        <path d="M${x - 4} ${y + 23}h8l-4 6z" fill="${cols[k % cols.length]}"/>
        <ellipse cx="${x - 7}" cy="${y - 9}" rx="4.5" ry="7" fill="#fff" opacity=".45"/>
        <text x="${x}" y="${y + 7}" class="al-num">${k + 1}</text></g></g>`;
    }).join('');
  },

  // Bulatan yang disurih menjadi matahari: sinar berputar & bercahaya
  matahari: () => `
    <circle cx="100" cy="80" r="52" fill="${SUN}" opacity=".25" class="al-glow"/>
    <g class="al-rays" style="transform-origin:100px 80px">${Array.from({ length: 10 }, (_, k) =>
      `<path d="M100 22V8" transform="rotate(${k * 36} 100 80)" stroke="${SUN}" stroke-width="7" stroke-linecap="round"/>`).join('')}</g>
    <g class="al-pop" style="transform-origin:100px 80px">
      <circle cx="100" cy="80" r="40" fill="${SUN}" stroke="${SUN_DEEP}" stroke-width="3"/>
      ${eyes(100, 74, 11, 4.2)}${smile(93, 88, 7)}
      <circle cx="80" cy="88" r="6" fill="#ff9a6b" opacity=".55"/><circle cx="120" cy="88" r="6" fill="#ff9a6b" opacity=".55"/>
    </g>`,

  // Bintang yang disurih berkelip, kilauan kecil muncul di sekeliling
  bintang: () => {
    const spark = (x, y, k) => `<path class="al-spark" style="--k:${k};transform-origin:${x}px ${y}px" d="M${x} ${y - 9}Q${x + 1.5} ${y - 1.5} ${x + 9} ${y}Q${x + 1.5} ${y + 1.5} ${x} ${y + 9}Q${x - 1.5} ${y + 1.5} ${x - 9} ${y}Q${x - 1.5} ${y - 1.5} ${x} ${y - 9}z" fill="#fff"/>`;
    return `
    <g class="al-twinkle" style="transform-origin:100px 80px">
      <path d="${PATHS.bintang}" transform="translate(42 22) scale(1.16)" fill="${SUN}" stroke="${SUN_DEEP}" stroke-width="2.6" stroke-linejoin="round"/>
      ${eyes(100, 82, 9, 3.6)}${smile(95, 92, 5)}
    </g>
    ${spark(36, 30, 0)}${spark(166, 40, 1)}${spark(156, 128, 2)}${spark(44, 120, 3)}`;
  },
};

/**
 * @param {{obj:string,text:string,count?:number}} entry  daripada getAlive()
 * @param {{label:string}} item  aktiviti yang baru disurih
 * @returns {string} HTML pentas, atau '' jika tiada lukisan
 */
export function aliveHTML(entry, item) {
  const draw = entry && ART[entry.obj];
  if (!draw) return '';
  return `
  <figure class="alive" data-action="skipAlive" role="img" aria-label="${entry.text}">
    <svg class="alive-stage" viewBox="0 0 200 160" aria-hidden="true">${draw(entry)}</svg>
    <span class="alive-glyph" aria-hidden="true">${item.kind === 'path' ? '' : item.label}</span>
    <figcaption class="alive-text">${entry.text}</figcaption>
  </figure>`;
}

export const ALIVE_OBJECTS = Object.keys(ART);
