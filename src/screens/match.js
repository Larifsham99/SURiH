import { button, ICON } from '../ui/kit.js';
import { render } from '../characters/index.js';
import { getModule, getItem, FORMS, POS_NAME, CONNECTS } from '../content/modules.js';
import { go, bind } from '../ui/router.js';
import { sfx } from '../audio/sfx.js';

/**
 * Permainan Padan bentuk huruf: huruf asal + petak kedudukan (kanan = awal).
 * Anak memilih bentuk huruf di kedudukan itu daripada 3 pilihan.
 * Tiada bunyi gagal: pilihan salah bergoyang lembut.
 */
export function match(root, { m, i }) {
  const mod = getModule(m);
  const item = mod && getItem(mod, i);
  if (!item?.letter) return go(mod ? `/modul/${m}` : '/utama', { replace: true });

  const { letter, pos, name } = item;
  // Peringkat 2: perkataan 3 huruf, huruf sasaran ditanda (ZWJ kekalkan sambungan huruf)
  const shown = (() => {
    if (!item.word) return letter;
    const { word, at } = item;
    const zl = at > 0 && CONNECTS(word[at - 1]) ? '\u200d' : '';
    const zr = at < word.length - 1 && CONNECTS(letter) ? '\u200d' : '';
    return `<span>${word.slice(0, at)}${zl}<span class="match-hl">${zl}${letter}${zr}</span>${zr}${word.slice(at + 1)}</span>`;
  })();
  // Pilihan dikocok supaya jawapan tidak sentiasa sejajar dengan petak kuning
  const choices = [0, 1, 2].sort(() => Math.random() - 0.5);
  let done = false;
  const timers = new Set();
  const later = (fn, ms) => timers.add(setTimeout(fn, ms));

  root.innerHTML = `
  <section class="screen trace match" style="--c:var(--${mod.color});--c-deep:var(--${mod.color}-deep)">
    <div class="trace-side trace-side--start">
      ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
      ${button({ label: 'Menu utama', icon: ICON.home, variant: 'plain', action: 'home', round: true })}
    </div>

    <div class="trace-main">
      <p class="trace-instr">${ICON.finger}<span>Cari ${name} di ${POS_NAME[pos]}</span></p>
      <div class="slate match-slate">
        <div class="match-letter${item.word ? ' match-word' : ''}" dir="rtl" lang="ar">${shown}</div>
        <div class="match-pos" dir="rtl" role="img" aria-label="Kedudukan: ${POS_NAME[pos]}">
          ${[0, 1, 2].map((k) => `<i class="${k === pos ? 'is-on' : ''}"></i>`).join('')}
        </div>
        <div class="match-choices" dir="rtl" lang="ar">
          ${choices.map((k) => `<button class="match-tile" data-action="choose" data-k="${k}" aria-label="Bentuk ${POS_NAME[k]}">${FORMS[k](letter)}</button>`).join('')}
        </div>
        <div class="match-forms" dir="rtl" lang="ar" aria-hidden="true">
          ${[0, 1, 2].map((k) => `<div><span class="match-tile">${FORMS[k](letter)}</span><small>${POS_NAME[k]}</small></div>`).join('')}
        </div>
      </div>
    </div>

    <div class="trace-side trace-side--end">
      <div class="coach">
        <p class="bubble coach-bubble">Petak kuning: ${name} di ${POS_NAME[pos]}!</p>
        <div class="coach-char">${render(mod.host, 'idle')}</div>
      </div>
    </div>
  </section>`;

  const slate = root.querySelector('.match-slate');
  const bubble = root.querySelector('.coach-bubble');
  const coach = root.querySelector('.coach-char');
  const say = (text, pose = 'idle', anim = 'bob') => {
    bubble.textContent = text;
    coach.innerHTML = render(mod.host, pose, { anim });
  };

  const unbind = bind(root, {
    back: () => go(`/modul/${m}`),
    home: () => go('/utama'),
    choose: (el) => {
      if (done) return;
      if (+el.dataset.k !== pos) {
        el.classList.remove('is-wiggle');
        void el.offsetWidth;
        el.classList.add('is-wiggle');
        sfx('tryAgain');
        say('Cuba yang lain!', 'think', 'nudge');
        return;
      }
      done = true;
      el.classList.add('is-ok');
      sfx('pop');
      say(`Hebat! ${name} di ${POS_NAME[pos]}`, 'cheer', 'cheer');
      later(() => { slate.classList.add('is-solved'); sfx('correct'); }, 700);
      later(() => go(`/tahniah/${m}/${i}`, { replace: true }), 3000);
    },
  });
  return () => {
    timers.forEach(clearTimeout);
    unbind();
  };
}
