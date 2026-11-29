import type { QuizQuestion } from './data';
import { P, WHO, drawBattle, mk } from './sprites';

const shuffle = <T,>(a: T[]): T[] => {
  const copy = a.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const esc = (s: string) =>
  String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m] || m));

export interface PuzzleHost {
  openPz: (html: string, wide?: boolean) => HTMLElement;
  closePz: () => void;
  sfx: (type: 'ok' | 'get' | 'bad' | 'portal') => void;
}

function shakeEl(el: Element) {
  el.classList.remove('shake');
  void (el as HTMLElement).offsetWidth;
  el.classList.add('shake');
}

const foot = (st = '') =>
  `<div class="foot"><span class="st" id="pzst">${st}</span><button class="ghost" id="pzx" type="button">Кейін</button></div>`;

function finishPz(host: PuzzleHost, sh: HTMLElement, res: (ok: boolean) => void, msg: string) {
  host.sfx('ok');
  const st = sh.querySelector('#pzst');
  if (st) st.textContent = msg;
  const b = sh.querySelector('#pzx') as HTMLButtonElement | null;
  if (b) {
    b.className = 'cta';
    b.textContent = 'Жалғастыру';
    b.onclick = () => {
      host.closePz();
      res(true);
    };
    b.focus();
  }
}

function bindClose(host: PuzzleHost, sh: HTMLElement, res: (ok: boolean) => void) {
  const b = sh.querySelector('#pzx') as HTMLButtonElement | null;
  if (b) {
    b.onclick = () => {
      host.closePz();
      res(false);
    };
  }
}

export function pzMatch(
  host: PuzzleHost,
  o: { eyebrow?: string; title: string; intro: string; lh: string; rh: string; pairs: Array<[string, string]> }
): Promise<boolean> {
  return new Promise((res) => {
    const R = shuffle(o.pairs.map((p, i) => ({ t: p[1], i })));
    const sh = host.openPz(
      `<div class="eyebrow">${esc(o.eyebrow || 'Сәйкестендіру')}</div><h2>${esc(o.title)}</h2><p>${esc(o.intro)}</p>
      <div class="mgrid"><div class="mcol"><div class="mh">${esc(o.lh)}</div>${o.pairs
        .map((p, i) => `<button type="button" class="mb" data-s="l" data-i="${i}">${esc(p[0])}</button>`)
        .join('')}</div>
      <div class="mcol"><div class="mh">${esc(o.rh)}</div>${R.map(
        (x) => `<button type="button" class="mb" data-s="r" data-i="${x.i}">${esc(x.t)}</button>`
      ).join('')}</div></div>${foot('Сол жақтан біреуін, сосын оң жақтан жұбын таңда.')}`,
      true
    );
    let sel: HTMLButtonElement | null = null;
    let left = o.pairs.length;
    let miss = 0;
    bindClose(host, sh, res);
    sh.querySelectorAll<HTMLButtonElement>('.mb').forEach((b) => {
      b.onclick = () => {
        if (b.disabled) return;
        if (b.dataset.s === 'l') {
          sh.querySelectorAll('.mb[data-s=l]').forEach((x) => x.classList.remove('sel'));
          b.classList.add('sel');
          sel = b;
          return;
        }
        if (!sel) {
          shakeEl(b);
          const st = sh.querySelector('#pzst');
          if (st) st.textContent = 'Алдымен сол жақ бағаннан таңда.';
          return;
        }
        if (sel.dataset.i === b.dataset.i) {
          sel.classList.remove('sel');
          sel.classList.add('ok');
          b.classList.add('ok');
          sel.disabled = b.disabled = true;
          sel = null;
          host.sfx('ok');
          if (--left === 0) {
            finishPz(host, sh, res, miss ? `Дұрыс! Қате саны: ${miss}` : 'Мінсіз! Бірде-бір қате жоқ.');
          }
        } else {
          miss++;
          host.sfx('bad');
          b.classList.add('bad');
          shakeEl(b);
          window.setTimeout(() => b.classList.remove('bad'), 400);
          const st = sh.querySelector('#pzst');
          if (st) st.textContent = 'Сәйкес келмейді. Тағы ойлан.';
        }
      };
    });
  });
}

export function pzOrder(
  host: PuzzleHost,
  o: { title: string; intro: string; items: Array<{ t: string; y: string }> }
): Promise<boolean> {
  return new Promise((res) => {
    const items = o.items.map((it, i) => ({ ...it, i }));
    const pool = shuffle(items);
    let next = 0;
    let miss = 0;
    const sh = host.openPz(
      `<div class="eyebrow">Хронология</div><h2>${esc(o.title)}</h2><p>${esc(o.intro)}</p><ol class="slots" id="slots">${items
        .map(() => '<li></li>')
        .join('')}</ol>
      <div class="mh" style="margin-bottom:6px">Оқиғалар</div><div class="pool" id="pool">${pool
        .map((x) => `<button type="button" class="mb" data-i="${x.i}">${esc(x.t)}</button>`)
        .join('')}</div>${foot('Ең ерте болған оқиғадан баста.')}`,
      true
    );
    bindClose(host, sh, res);
    const slots = sh.querySelectorAll('#slots li');
    sh.querySelectorAll<HTMLButtonElement>('#pool .mb').forEach((b) => {
      b.onclick = () => {
        const i = +(b.dataset.i || 0);
        if (i === next) {
          const it = items[i];
          slots[next].innerHTML = `<span>${esc(it.t)}</span><span class="yr">${esc(it.y)}</span>`;
          slots[next].classList.add('ok');
          b.remove();
          next++;
          host.sfx('ok');
          if (next === items.length) {
            finishPz(host, sh, res, miss ? `Хронология қалпына келді. Қате саны: ${miss}` : 'Хронология мінсіз реттелді!');
          }
        } else {
          miss++;
          host.sfx('bad');
          shakeEl(b);
          const st = sh.querySelector('#pzst');
          if (st) st.textContent = i < next ? '' : 'Бұдан ертерек болған оқиға бар.';
        }
      };
    });
  });
}

export function pzMap(host: PuzzleHost): Promise<boolean> {
  return new Promise((res) => {
    const tribes: Array<[string, string]> = [
      ['Тиграхауда', 'шошақ бөрікті сақтар'],
      ['Хаомаварга', 'хаома дайындайтын сақтар'],
      ['Парадарайя', 'теңіздің арғы жағындағы сақтар'],
    ];
    const pins: Array<[number, number, string]> = [
      [262, 112, 'A'],
      [188, 168, 'B'],
      [96, 92, 'C'],
    ];
    const svg = `<svg viewBox="0 0 320 210" role="img" aria-label="Ежелгі Қазақстан картасы">
      <rect width="320" height="210" fill="#efe2c0"/>
      <path d="M40 40 Q120 18 210 30 Q290 34 306 70 Q312 120 290 150 Q250 176 200 186 Q120 196 70 170 Q36 140 30 100 Z" fill="#e2cf9c" stroke="#a08440" stroke-width="1.5"/>
      <path d="M10 60 Q26 80 22 120 Q18 160 30 196 L0 196 L0 60 Z" fill="#9cc3cf" stroke="#6f97a5"/>
      <ellipse cx="96" cy="112" rx="15" ry="20" fill="#9cc3cf" stroke="#6f97a5"/>
      <path d="M196 70 Q220 64 246 74 Q240 80 220 78 Q206 80 196 76 Z" fill="#9cc3cf" stroke="#6f97a5"/>
      <path d="M110 120 Q150 140 180 150 Q210 160 238 150" fill="none" stroke="#5f8fa5" stroke-width="2"/>
      <g fill="#8a7458">${[
        [236, 140],
        [252, 132],
        [270, 128],
        [286, 136],
        [206, 184],
        [222, 180],
        [190, 190],
      ]
        .map(([x, y]) => `<path d="M${x - 9} ${y + 8} L${x} ${y - 8} L${x + 9} ${y + 8} Z"/>`)
        .join('')}</g>
      <g fill="#5a4a2a" font-family="Montserrat,sans-serif" font-size="8" font-weight="600">
        <text x="4" y="54">Каспий</text><text x="76" y="140">Арал</text><text x="200" y="62">Балқаш</text><text x="140" y="132">Сырдария</text><text x="252" y="158">Тянь-Шань</text><text x="214" y="204">Памир</text><text x="246" y="104">Жетісу</text></g>
      ${pins
        .map(
          (p, i) =>
            `<g class="pin" data-i="${i}" tabindex="0" role="button" aria-label="Нүкте ${p[2]}"><circle class="o" cx="${p[0]}" cy="${p[1]}" r="10"/><text x="${p[0] - 3.5}" y="${p[1] + 4}">${p[2]}</text></g>`
        )
        .join('')}</svg>`;
    const sh = host.openPz(
      `<div class="eyebrow">Картамен жұмыс</div><h2>Сақ тайпаларының мекені</h2><p>Тайпаны таңдап, оның мекенін картадан белгіле. Тиграхауда — Жетісу мен Тянь-Шань, Хаомаварга — Сырдарияның орта ағысы мен Памир, Парадарайя — Арал маңы.</p>
      <div class="mapwrap">${svg}</div><div class="mcol" style="margin-top:10px">${tribes
        .map((t, i) => `<button type="button" class="mb" data-i="${i}"><b>${t[0]}</b> — ${t[1]}</button>`)
        .join('')}</div>${foot('Алдымен тайпаны таңда.')}`
    );
    bindClose(host, sh, res);
    let sel: HTMLButtonElement | null = null;
    let left = 3;
    let miss = 0;
    sh.querySelectorAll<HTMLButtonElement>('.mb').forEach((b) => {
      b.onclick = () => {
        if (b.disabled) return;
        sh.querySelectorAll('.mb').forEach((x) => x.classList.remove('sel'));
        b.classList.add('sel');
        sel = b;
      };
    });
    sh.querySelectorAll<SVGGElement>('.pin').forEach((g) => {
      const f = () => {
        if (g.classList.contains('ok')) return;
        const st = sh.querySelector('#pzst');
        if (!sel) {
          if (st) st.textContent = 'Алдымен тайпаны таңда.';
          return;
        }
        if (sel.dataset.i === g.dataset.i) {
          g.classList.add('ok');
          sel.classList.remove('sel');
          sel.classList.add('ok');
          sel.disabled = true;
          sel = null;
          host.sfx('ok');
          if (--left === 0) {
            finishPz(host, sh, res, miss ? `Карта толды. Қате: ${miss}` : 'Карта мінсіз толтырылды!');
          }
        } else {
          miss++;
          host.sfx('bad');
          shakeEl(sel);
          if (st) st.textContent = 'Бұл басқа тайпаның мекені.';
        }
      };
      g.onclick = f;
      g.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          f();
        }
      };
    });
  });
}

export function pzTiles(host: PuzzleHost): Promise<boolean> {
  return new Promise((res) => {
    const pic = mk(80, 80, drawBattle);
    const big = mk(240, 240, (c) => {
      c.imageSmoothingEnabled = false;
      c.drawImage(pic, 0, 0, 240, 240);
    });
    const url = big.toDataURL();
    let order: number[];
    do {
      order = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    } while (order.every((v, i) => v === i));

    const sh = host.openPz(
      `<div class="eyebrow">Бейнені құрастыру</div><h2>Тұмар мен Кир шайқасы</h2><p>Тасқа салынған сурет шашылып қалған. Екі бөлікті кезекпен басып орындарын ауыстыр да, <b>«Тексеру»</b> батырмасын бас.</p>
      <div class="tiles" id="tg"></div>
      <div class="tcontrols">
        <button class="ghost" id="tBack" type="button" disabled>← Артқа</button>
        <button class="cta" id="tCheck" type="button">Тексеру</button>
        <button class="ghost" id="tFwd" type="button" disabled>Алға →</button>
      </div>
      <div class="foot"><span class="st" id="pzst">Бөлікті таңда.</span><button class="cta" id="tDone" type="button" hidden>Жалғастыру</button></div>`
    );

    const tg = sh.querySelector('#tg') as HTMLElement;
    const tBack = sh.querySelector('#tBack') as HTMLButtonElement;
    const tCheck = sh.querySelector('#tCheck') as HTMLButtonElement;
    const tFwd = sh.querySelector('#tFwd') as HTMLButtonElement;
    const tDone = sh.querySelector('#tDone') as HTMLButtonElement;
    const st = sh.querySelector('#pzst') as HTMLElement;

    const history: number[][] = [order.slice()];
    let histIdx = 0;
    let sel = -1;
    let moves = 0;
    let checked = false;
    let solved = false;

    const syncButtons = () => {
      tBack.disabled = solved || histIdx <= 0;
      tFwd.disabled = solved || histIdx >= history.length - 1;
      tCheck.disabled = solved;
    };

    const draw = () => {
      tg.innerHTML = order
        .map((v, i) => {
          const cls = [
            'tile',
            sel === i ? 'sel' : '',
            checked ? (v === i ? 'ok' : 'bad') : '',
          ]
            .filter(Boolean)
            .join(' ');
          return `<button type="button" class="${cls}" data-i="${i}" ${solved ? 'disabled' : ''} aria-label="Бөлік ${i + 1}" style="background-image:url(${url});background-position:${(v % 3) * 50}% ${Math.floor(v / 3) * 50}%"></button>`;
        })
        .join('');
      syncButtons();
      tg.querySelectorAll<HTMLButtonElement>('.tile').forEach((b) => {
        b.onclick = () => {
          if (solved) return;
          const i = +(b.dataset.i || 0);
          if (sel < 0) {
            sel = i;
            draw();
            return;
          }
          if (sel !== i) {
            [order[sel], order[i]] = [order[i], order[sel]];
            moves++;
            checked = false;
            history.splice(histIdx + 1);
            history.push(order.slice());
            histIdx = history.length - 1;
            st.textContent = `Жүріс: ${moves}. Дайын болсаң «Тексеру» бас.`;
          }
          sel = -1;
          draw();
        };
      });
    };

    tBack.onclick = () => {
      if (solved || histIdx <= 0) return;
      histIdx--;
      order = history[histIdx].slice();
      sel = -1;
      checked = false;
      st.textContent = `Артқа шегініс (${histIdx}/${history.length - 1}).`;
      draw();
    };

    tFwd.onclick = () => {
      if (solved || histIdx >= history.length - 1) return;
      histIdx++;
      order = history[histIdx].slice();
      sel = -1;
      checked = false;
      st.textContent = `Алға жылжу (${histIdx}/${history.length - 1}).`;
      draw();
    };

    tCheck.onclick = () => {
      if (solved) return;
      sel = -1;
      checked = true;
      const okCount = order.filter((v, i) => v === i).length;
      if (okCount === order.length) {
        solved = true;
        draw();
        host.sfx('ok');
        st.textContent = `Дұрыс! Сурет толық құрастырылды! Жүріс саны: ${moves}.`;
        tDone.hidden = false;
        tDone.onclick = () => {
          host.closePz();
          res(true);
        };
        tDone.focus();
      } else {
        draw();
        host.sfx('bad');
        shakeEl(tg);
        st.textContent = `Қате! ${okCount} / ${order.length} бөлік өз орнында (жасыл — дұрыс, қызыл — қате).`;
      }
    };

    draw();
  });
}

export function pzRotate(host: PuzzleHost): Promise<boolean> {
  return new Promise((res) => {
    let ang = [2, 3, 4, 5, 6][(Math.random() * 5) | 0];
    const sh = host.openPz(
      `<div class="eyebrow">Орналасу жүйесі</div><h2>Мұртты қорған</h2><p>Қорған үстінен көрініп тұр. Тас жалдар («мұрттар») күн шығатын жаққа қарай созылуы керек. Қорғанды дұрыс бағытқа бұр.</p>
      <div class="rot"><canvas id="rc" width="220" height="220" aria-label="Қорғанның жоғарыдан көрінісі"></canvas><div class="rotb"><button class="ghost" id="rl" type="button">⟲ Солға бұру</button><button class="ghost" id="rr" type="button">Оңға бұру ⟳</button><button class="cta" id="rk" type="button">Тексеру</button></div></div>${foot('С — солтүстік, Ш — шығыс, О — оңтүстік, Б — батыс.')}`
    );
    bindClose(host, sh, res);
    const cv = sh.querySelector('#rc') as HTMLCanvasElement;
    const c = cv.getContext('2d')!;
    const draw = () => {
      c.clearRect(0, 0, 220, 220);
      c.fillStyle = '#cfd9b8';
      c.fillRect(0, 0, 220, 220);
      c.fillStyle = '#172536';
      c.font = '700 16px Montserrat,sans-serif';
      c.textAlign = 'center';
      c.fillText('С', 110, 22);
      c.fillText('О', 110, 210);
      c.fillText('Ш', 204, 116);
      c.fillText('Б', 16, 116);
      c.save();
      c.translate(110, 110);
      c.rotate((ang * Math.PI) / 4);
      c.fillStyle = '#5f7a52';
      c.beginPath();
      c.arc(0, 0, 30, 0, 7);
      c.fill();
      c.fillStyle = '#7a9a68';
      c.beginPath();
      c.arc(-6, -6, 18, 0, 7);
      c.fill();
      c.fillStyle = '#6f747c';
      for (let i = 0; i < 12; i++) {
        const t = i / 11;
        c.fillRect(30 + t * 60, -10 - t * t * 24, 5, 4);
        c.fillRect(30 + t * 60, 6 + t * t * 24, 5, 4);
      }
      c.restore();
    };
    draw();
    const rl = sh.querySelector('#rl') as HTMLButtonElement;
    const rr = sh.querySelector('#rr') as HTMLButtonElement;
    const rk = sh.querySelector('#rk') as HTMLButtonElement;
    rl.onclick = () => {
      ang = (ang + 7) % 8;
      draw();
    };
    rr.onclick = () => {
      ang = (ang + 1) % 8;
      draw();
    };
    rk.onclick = () => {
      if (ang === 0) {
        rk.disabled = true;
        rl.disabled = true;
        rr.disabled = true;
        finishPz(host, sh, res, 'Дұрыс! Мұрттар шығысқа, күн шығатын жаққа қарайды.');
      } else {
        host.sfx('bad');
        shakeEl(cv);
        const st = sh.querySelector('#pzst');
        if (st) st.textContent = 'Әлі емес. Күн қай жақтан шығады?';
      }
    };
  });
}

export function pzRunes(host: PuzzleHost): Promise<boolean> {
  return new Promise((res) => {
    const words = [
      { r: ['𐱅', '𐰇', '𐰼', '𐰜'], s: ['т', 'ү', 'р', 'к'], m: '«ТҮРК» — түрік халқының өз атауы.' },
      { r: ['𐱅', '𐰭', '𐰼', '𐰃'], s: ['т', 'ң', 'р', 'і'], m: '«ТӘҢІРІ» — Көк Тәңірі, көне түркілердің жоғарғы құдайы. Дауысты «ә» жазылмаған.' },
    ];
    const legend: Array<[string, string]> = [
      ['𐱅', 'т'],
      ['𐰇', 'ү'],
      ['𐰼', 'р'],
      ['𐰜', 'к'],
      ['𐰭', 'ң'],
      ['𐰃', 'і'],
      ['𐰀', 'а'],
      ['𐰉', 'б'],
      ['𐰴', 'қ'],
      ['𐰢', 'м'],
    ];
    let wi = 0;
    let cur = 0;
    let miss = 0;
    const sh = host.openPz(
      `<div class="eyebrow">Руна жазуы</div><h2>Күлтегін тасындағы жазу</h2><p>Орхон жазуы <b>оңнан солға</b> қарай оқылады. Томсен кестесіне қарап, әр таңбаның дыбысын тап. Ең оң жақтағы таңбадан баста.</p>
      <div id="rw"></div><div class="mh">Томсен кестесі</div><div class="legend">${legend
        .map(([r, s]) => `<div><i>${r}</i><b>${s}</b></div>`)
        .join('')}</div><div class="keys" id="rk"></div>${foot('')}`,
      true
    );
    bindClose(host, sh, res);
    const keysEl = sh.querySelector('#rk') as HTMLElement;
    keysEl.innerHTML = shuffle(legend.map((l) => l[1]))
      .map((s) => `<button type="button" data-s="${s}">${s}</button>`)
      .join('');
    const draw = () => {
      const w = words[wi];
      const rw = sh.querySelector('#rw') as HTMLElement;
      rw.innerHTML = `<div class="mh">Жазу ${wi + 1} / ${words.length}</div><div class="runes">${w.r
        .map(
          (g, i) =>
            `<div class="rcell"><div class="rglyph">${g}</div><div class="rslot${i < cur ? ' ok' : i === cur ? ' cur' : ''}">${i < cur ? w.s[i] : ''}</div></div>`
        )
        .join('')}</div>`;
    };
    draw();
    keysEl.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      b.onclick = () => {
        const w = words[wi];
        if (cur >= w.r.length) return;
        const st = sh.querySelector('#pzst');
        if (b.dataset.s === w.s[cur]) {
          cur++;
          host.sfx('ok');
          draw();
          if (cur === w.r.length) {
            if (st) st.textContent = w.m;
            if (wi < words.length - 1) {
              const nb = document.createElement('button');
              nb.type = 'button';
              nb.className = 'cta';
              nb.textContent = 'Келесі жазу';
              nb.style.marginTop = '8px';
              sh.querySelector('#rw')?.appendChild(nb);
              nb.onclick = () => {
                wi++;
                cur = 0;
                if (st) st.textContent = '';
                draw();
              };
            } else {
              finishPz(host, sh, res, w.m + (miss ? ` Қате саны: ${miss}.` : ''));
            }
          }
        } else {
          miss++;
          host.sfx('bad');
          shakeEl(b);
          if (st) st.textContent = 'Бұл таңба басқаша оқылады. Кестеге қара.';
        }
      };
    });
  });
}

export function pzCode(host: PuzzleHost, o: { title: string; clue: string; code: string }): Promise<boolean> {
  return new Promise((res) => {
    const d = [0, 0, 0, 0];
    const sh = host.openPz(
      `<div class="eyebrow">Ескі сейф</div><h2>${esc(o.title)}</h2><p>${esc(o.clue)}</p><div class="lock">${d
        .map(
          (_, i) =>
            `<div class="dig"><button type="button" data-i="${i}" data-d="1" aria-label="Көбейту">▲</button><b id="d${i}">0</b><button type="button" data-i="${i}" data-d="-1" aria-label="Азайту">▼</button></div>`
        )
        .join('')}</div>
      <div style="text-align:center"><button class="cta" id="ck" type="button">Ашу</button></div>${foot('')}`
    );
    bindClose(host, sh, res);
    sh.querySelectorAll<HTMLButtonElement>('.dig button').forEach((b) => {
      b.onclick = () => {
        const i = +(b.dataset.i || 0);
        const delta = +(b.dataset.d || 0);
        d[i] = (d[i] + delta + 10) % 10;
        const digEl = sh.querySelector('#d' + i);
        if (digEl) digEl.textContent = String(d[i]);
      };
    });
    const ck = sh.querySelector('#ck') as HTMLButtonElement;
    ck.onclick = () => {
      if (d.join('') === o.code) {
        ck.disabled = true;
        finishPz(host, sh, res, 'Сейф ашылды!');
      } else {
        host.sfx('bad');
        const lockEl = sh.querySelector('.lock');
        if (lockEl) shakeEl(lockEl);
        const st = sh.querySelector('#pzst');
        if (st) st.textContent = 'Код қате. Естеліктегі жылды есіңе түсір.';
      }
    };
  });
}

export function quizBattle(
  host: PuzzleHost,
  o: { foe: string; eyebrow: string; qs: QuizQuestion[]; need: number }
): Promise<{ pct: number; pass: boolean }> {
  return new Promise((res) => {
    const qs = o.qs;
    const n = qs.length;
    const allowed = n - o.need;
    const lives0 = allowed + 1;
    let i = 0;
    let ok = 0;
    let lives = lives0;
    const sh = host.openPz(
      `<div class="battle"><div class="eyebrow">${esc(o.eyebrow)}</div><div class="bhead"><img class="bport" src="${WHO[o.foe].img}" alt=""><div class="bmeta"><b>${esc(P[o.foe].name)}</b><div class="hp"><i id="hp" style="width:100%"></i></div><div class="hearts" id="hearts"></div></div></div>
      <div class="bq" id="bq"></div><div class="bopts" id="bo"></div><div class="bfb" id="bf" hidden></div></div>`,
      true
    );

    const hearts = () => {
      const el = sh.querySelector('#hearts');
      if (el) el.innerHTML = '♥'.repeat(lives) + '<s>' + '♥'.repeat(Math.max(0, lives0 - lives)) + '</s>';
    };

    const end = () => {
      const pct = Math.round((ok / n) * 100);
      const pass = pct >= 70 && lives > 0;
      const bq = sh.querySelector('#bq');
      if (bq) bq.innerHTML = `<small>НӘТИЖЕ</small><div class="big">${pct}%</div>`;
      const bo = sh.querySelector('#bo');
      if (bo) bo.innerHTML = '';
      const bf = sh.querySelector('#bf') as HTMLElement;
      bf.hidden = false;
      bf.className = 'bfb ' + (pass ? 'ok' : 'no');
      bf.innerHTML = `${ok} / ${n} дұрыс жауап. Өту шегі — 70%. ${
        pass ? 'Сынақтан өттің!' : 'Бұл жолы жетпеді. Сандықтағы энциклопедияны оқып, қайта кел.'
      }<div style="margin-top:10px"><button class="cta" id="bx" type="button">Жалғастыру</button></div>`;
      const bx = sh.querySelector('#bx') as HTMLButtonElement;
      bx.onclick = () => {
        host.closePz();
        res({ pct, pass });
      };
      host.sfx(pass ? 'get' : 'bad');
    };

    const step = () => {
      if (i >= n || lives <= 0) {
        end();
        return;
      }
      const q = qs[i];
      const opts = shuffle(q.o.map((t, k) => ({ t, ok: k === 0 })));
      hearts();
      const bq = sh.querySelector('#bq');
      if (bq) bq.innerHTML = `<small>СҰРАҚ ${i + 1} / ${n}</small>${esc(q.q)}`;
      const bf = sh.querySelector('#bf') as HTMLElement;
      bf.hidden = true;
      const bo = sh.querySelector('#bo') as HTMLElement;
      bo.innerHTML = opts.map((x, k) => `<button type="button" class="mb" data-k="${k}">${k + 1}. ${esc(x.t)}</button>`).join('');
      bo.querySelectorAll<HTMLButtonElement>('.mb').forEach((b) => {
        b.onclick = () => {
          const x = opts[+(b.dataset.k || 0)];
          bo.querySelectorAll<HTMLButtonElement>('.mb').forEach((z) => {
            z.disabled = true;
          });
          if (x.ok) {
            ok++;
            b.classList.add('ok');
            host.sfx('ok');
          } else {
            lives--;
            b.classList.add('bad');
            shakeEl(b);
            host.sfx('bad');
            bo.querySelectorAll<HTMLButtonElement>('.mb').forEach((z, k) => {
              if (opts[k].ok) z.classList.add('ok');
            });
          }
          const hp = sh.querySelector('#hp') as HTMLElement | null;
          if (hp) hp.style.width = Math.max(0, 100 - (ok / Math.max(1, o.need)) * 100) + '%';
          hearts();
          bf.hidden = false;
          bf.className = 'bfb ' + (x.ok ? 'ok' : 'no');
          bf.innerHTML = `<b>${x.ok ? 'Дұрыс!' : 'Қате.'}</b> ${esc(q.e)}<div style="margin-top:8px"><button class="cta" id="bn" type="button">Келесі</button></div>`;
          const bn = sh.querySelector('#bn') as HTMLButtonElement;
          bn.onclick = () => {
            i++;
            step();
          };
          bn.focus();
        };
      });
    };
    step();
  });
}
