import { button, ICON } from '../ui/kit.js';
import { render } from '../characters/index.js';
import { getModule, getItem, gapWord } from '../content/modules.js';
import { go, bind } from '../ui/router.js';
import { sfx } from '../audio/sfx.js';

// Huruf kedua dalam semua gabungan — sumber pilihan pengganggu

/**
 * Permainan Lengkapkan perkataan: perkataan bersambung dengan satu petak
 * kosong (huruf kedua). Anak memilih huruf yang hilang daripada 3 pilihan.
 * Tiada bunyi gagal: pilihan salah bergoyang lembut.
 */
export function fill(root, { m, i }) {
  const mod = getModule(m);
  const item = mod && getItem(mod, i);
  if (!item?.parts) return go(mod ? `/modul/${m}` : '/utama', { replace: true });

  // Peringkat 1: huruf kedua hilang; Peringkat 2: huruf tengah/akhir (item.miss)
  const miss = item.miss ?? 1;
  const answer = item.parts[miss];
  const [before, after] = gapWord(item.parts, miss);
  const POOL = [...new Set(mod.items.filter((x) => x.game === 'fill' && x.level === item.level).map((x) => x.parts[x.miss ?? 1]))];
  const others = POOL.filter((c) => c !== answer).sort(() => Math.random() - 0.5).slice(0, 2);
  const choices = [answer, ...others].sort(() => Math.random() - 0.5);
  const parts = item.name.split(' ');
  const hint = `${parts.slice(0, miss).join(' ')} … ${parts.slice(miss).join(' ')}!`;
  let done = false;
  const timers = new Set();
  const later = (fn, ms) => timers.add(setTimeout(fn, ms));

  root.innerHTML = `
  <section class="screen trace fill" style="--c:var(--${mod.color});--c-deep:var(--${mod.color}-deep)">
    <div class="trace-side trace-side--start">
      ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
      ${button({ label: 'Menu utama', icon: ICON.home, variant: 'plain', action: 'home', round: true })}
    </div>

    <div class="trace-main">
      <div class="slate fill-slate">
        <p class="fill-ask" role="status">${ICON.finger}<span>Pilih huruf yang hilang</span></p>
        <div class="fill-word" dir="rtl" lang="ar" aria-label="${parts[0]} dan satu huruf hilang">
          <span>${before}</span><span class="fill-gap"></span>${after ? `<span>${after}</span>` : ''}
        </div>
        <div class="fill-done" dir="rtl" lang="ar" aria-hidden="true">${item.parts.join('')}</div>
        <p class="join-sum" dir="rtl" lang="ar" aria-hidden="true">${item.parts.join(' + ')} = ${item.parts.join('')}</p>
        <div class="match-choices" dir="rtl" lang="ar">
          ${choices.map((c) => `<button class="match-tile" data-action="choose" data-c="${c}" aria-label="Huruf ${c}">${c}</button>`).join('')}
        </div>
      </div>
    </div>

    <div class="trace-side trace-side--end">
      <div class="coach">
        <p class="bubble coach-bubble">${hint}</p>
        <div class="coach-char">${render(mod.host, 'idle')}</div>
      </div>
    </div>
  </section>`;

  const slate = root.querySelector('.fill-slate');
  const ask = root.querySelector('.fill-ask');
  const gap = root.querySelector('.fill-gap');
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
      if (el.dataset.c !== answer) {
        el.classList.remove('is-wiggle');
        void el.offsetWidth;
        el.classList.add('is-wiggle');
        sfx('tryAgain');
        ask.classList.remove('is-nudge');
        void ask.offsetWidth;
        ask.classList.add('is-nudge');
        gap.classList.remove('is-hint');
        void gap.offsetWidth;
        gap.classList.add('is-hint');
        say(`Cuba sekali lagi! ${hint}`, 'think', 'nudge');
        return;
      }
      done = true;
      el.classList.add('is-ok');
      gap.textContent = answer;
      sfx('pop');
      say(`Hebat! ${item.name}`, 'cheer', 'cheer');
      later(() => { slate.classList.add('is-solved'); sfx('correct'); }, 700);
      later(() => go(`/tahniah/${m}/${i}`, { replace: true }), 3000);
    },
  });
  return () => {
    timers.forEach(clearTimeout);
    unbind();
  };
}
