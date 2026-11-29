import { GameAudio } from './audio';
import { NOTES, Q, type QuizQuestion } from './data';
import { ERAS, allArtsInEra } from './eras';
import { pzCode, pzMap, pzMatch, pzOrder, pzRotate, pzRunes, pzTiles, quizBattle, type PuzzleHost } from './puzzles';
import { LANDMARKS, STATUS_LABEL, getEraQuests, resolveActiveQuest, setActiveQuest } from './quests';
import { P, WHO, person } from './sprites';
import type { EraArtifact, EraProgress, Facing, HeroKey, LandmarkItem, QuestItem, SaveState, Spot, WorldData } from './types';

const SAVE = 'iqazyna-save-v1';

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

const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

const S0 = (): SaveState => ({
  v: 1,
  hero: 'qaisar',
  era: 0,
  unlocked: 1,
  x: 0,
  y: 0,
  ev: {},
  notes: {},
  final: null,
  ended: false,
  sound: true,
  started: false,
  activeQuest: {},
});

export function initIQazyna(root: HTMLElement): () => void {
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let S: SaveState = S0();
  let destroyed = false;
  let rafId = 0;

  const ev = (i = S.era): EraProgress => {
    const id = ERAS[i].id;
    return S.ev[id] || (S.ev[id] = { done: {}, got: {}, score: null, intro: false });
  };

  function save() {
    try {
      localStorage.setItem(SAVE, JSON.stringify(S));
    } catch {
      // ignore storage quota errors
    }
  }

  function loadSave(): SaveState | null {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE) || 'null');
      return d && d.v === 1 ? (d as SaveState) : null;
    } catch {
      return null;
    }
  }

  const allArts = (i: number) => allArtsInEra(ERAS[i], ev(i));
  const tasksDone = (i: number) => ERAS[i].tasks.filter((t) => !t.late).every((t) => ev(i).done[t.id]);
  const npcOn = (n: { when?: (e: EraProgress) => boolean }) => !n.when || n.when(ev());
  const totalArts = () => ERAS.reduce((s, e, i) => s + e.arts.filter((a) => ev(i).got[a.id]).length, 0);
  const ARTS_N = ERAS.reduce((s, e) => s + e.arts.length, 0);
  const hn = () => P[S.hero].name;
  const other = (): HeroKey => (S.hero === 'qaisar' ? 'qazyna' : 'qaisar');

  const audio = new GameAudio(() => S.started);
  const sfx = (t: 'ok' | 'get' | 'bad' | 'portal') => audio.sfx(t);

  function toggleSound() {
    audio.setEnabled(!audio.on);
    S.sound = audio.on;
    const bSnd = $('bSnd');
    bSnd.setAttribute('aria-pressed', String(audio.on));
    bSnd.textContent = audio.on ? 'Дыбыс' : 'Дыбыссыз';
    save();
  }

  /* ================= DIALOG ================= */
  const dlg = $('dlg');
  const dtext = $('dtext');
  const dch = $('dchoices');
  const dnext = $('dnext');
  let busy = false;
  let adv: (() => void) | null = null;
  let typer: number | null = null;
  let full = '';
  let pick: ((idx: number) => void) | null = null;

  function show(who: string, text: string) {
    const w = WHO[who];
    $('dname').textContent = w.name;
    $<HTMLImageElement>('dport').src = w.img;
    dlg.hidden = false;
    full = text;
    if (typer !== null) {
      clearInterval(typer);
      typer = null;
    }
    if (reduced) {
      dtext.textContent = text;
      return;
    }
    let i = 0;
    dtext.textContent = '';
    typer = window.setInterval(() => {
      i += 2;
      dtext.textContent = full.slice(0, i);
      if (i >= full.length) {
        if (typer !== null) clearInterval(typer);
        typer = null;
      }
    }, 16);
  }

  function advance() {
    if (!adv) return;
    if (typer !== null) {
      clearInterval(typer);
      typer = null;
      dtext.textContent = full;
      return;
    }
    const r = adv;
    adv = null;
    r();
  }

  const say = (who: string, text: string) =>
    new Promise<void>((res) => {
      show(who, text);
      dch.hidden = true;
      dnext.hidden = false;
      adv = res;
    });

  const choose = (who: string, text: string, opts: string[]) =>
    new Promise<number>((res) => {
      show(who, text);
      dnext.hidden = true;
      dch.innerHTML = '';
      opts.forEach((t, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = `${i + 1}. ${t}`;
        b.onclick = (e) => {
          e.stopPropagation();
          pick = null;
          res(i);
        };
        dch.appendChild(b);
      });
      pick = (i) => {
        if (i < opts.length) {
          pick = null;
          res(i);
        }
      };
      dch.hidden = false;
    });

  dlg.addEventListener('click', advance);

  async function run(fn: () => Promise<void>) {
    if (busy) return;
    busy = true;
    keys.clear();
    jv.x = 0;
    jv.y = 0;
    try {
      await fn();
    } catch (e) {
      console.error(e);
    } finally {
      dlg.hidden = true;
      adv = null;
      pick = null;
      busy = false;
      refresh();
      save();
    }
  }

  let toastT = 0;
  function toast(t: string) {
    const el = $('toast');
    el.textContent = t;
    el.hidden = false;
    clearTimeout(toastT);
    toastT = window.setTimeout(() => {
      el.hidden = true;
    }, 3800);
  }

  async function askUntil(who: string, q: string, opts: string[], wrong: string) {
    for (;;) {
      const o = shuffle(opts.map((t, i) => ({ t, ok: i === 0 })));
      const i = await choose(who, q, o.map((v) => v.t));
      if (o[i].ok) {
        sfx('ok');
        return;
      }
      sfx('bad');
      await say(who, wrong);
    }
  }

  async function learn(k: string) {
    if (S.notes[k]) return;
    S.notes[k] = true;
    await say('note', `${NOTES[k].t} — энциклопедияға жазылды. ${NOTES[k].x}`);
  }

  function complete(id: string, msg?: string) {
    const E = ev();
    if (E.done[id]) return;
    E.done[id] = true;
    sfx('get');
    toast(msg || 'Тапсырма орындалды');
    resolveActiveQuest(S);
    checkEra();
    refresh();
    save();
  }

  function checkEra() {
    const i = S.era;
    if (ERAS[i].portal && tasksDone(i) && allArts(i) && ev(i).score == null) {
      toast('Бәрі жиналды! Порталдағы сынаққа бар.');
    }
  }

  async function gate() {
    if (ev().done.meet) return true;
    const n = ERAS[S.era].tasks[0].t;
    await say('note', `Алдымен: ${n.charAt(0).toLowerCase()}${n.slice(1)}.`);
    return false;
  }

  /* ================= PUZZLE HOST ================= */
  const pz = $('pz');
  const pzs = $('pzs');
  const puzzleHost: PuzzleHost = {
    openPz(html, wide) {
      dlg.hidden = true;
      pzs.className = 'sheet parch' + (wide ? ' wide' : '');
      pzs.innerHTML = html;
      pz.hidden = false;
      pzs.scrollTop = 0;
      return pzs;
    },
    closePz() {
      pz.hidden = true;
      pzs.innerHTML = '';
    },
    sfx,
  };

  /* ================= ERA ACTIONS ================= */
  const sakaTomiris = () =>
    run(async () => {
      const E = ev();
      if (!E.done.meet) {
        await say('tomiris', 'Мен — Тұмар, массагеттердің патшайымы. Гректер мені Томирис деп атайды.');
        await say('tomiris', 'Түнектің көлеңкесі даламызды аралап, «аң стиліндегі» үш алтын бұйымды шашып кетті. Оларсыз біздің жадымыз өшеді.');
        await say(
          'tomiris',
          `Үшеуін де тап, ${hn()}. Тас жазбадан тайпаларымыздың мекенін біл, Алтын адаммен сөйлес, таңбалы тастағы суретті құрастыр, мұртты қорғанды зертте.`
        );
        complete('meet', 'Тапсырмалар ашылды');
        return;
      }
      if (E.done.war && !S.notes.tom) {
        await say('tomiris', 'Сен таңбалы тастағы суретті құрастырдың. Сол шайқасты айтып берейін.');
      }
      if (!S.notes.tom) {
        await say('tomiris', 'Б.з.б. 530 жылы парсы патшасы II Кир жерімізге басып кірді. Ұлым Спаргапис тұтқынға түсіп, қаза тапты.');
        await say('tomiris', 'Шешуші шайқаста массагеттер Кирдің әскерін талқандады. Мұны ұмытпа.');
        await learn('tom');
        return;
      }
      await say(
        'tomiris',
        tasksDone(0) && allArts(0)
          ? 'Бәрін жинадың. Шығыстағы порталға бар. Түнектің көлеңкесі сені сынайды.'
          : 'Әлі бәрі жиналған жоқ. Қорғандардың арасын жақсылап қара.'
      );
    });

  const sakaAltyn = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.alt) {
        await say('altyn', 'Үш әлемді есіңде сақта: жер асты, жер беті және аспан.');
        return;
      }
      await say('altyn', 'Мені осы Есік қорғанынан 1969–1970 жылдары археолог Кемел Ақышев тапты. Киімімде төрт мыңға жуық алтын әшекей бар.');
      await say('altyn', 'Шошақ бас киіміме қара. Ондағы бейнелер үш қабат болып орналасқан. Әр қабат бір әлемді білдіреді.');
      if (
        await pzMatch(puzzleHost, {
          title: '«Үш әлем» символы',
          intro: 'Бас киімдегі қабатты ол бейнелейтін әлеммен сәйкестендір.',
          lh: 'Бас киімдегі қабат',
          rh: 'Әлем',
          pairs: [
            ['Ең ұшындағы арқар мен құс', 'Аспан, жоғарғы әлем'],
            ['Ортадағы қанатты тұлпарлар мен аңдар', 'Жер беті, орта әлем'],
            ['Төмендегі таулар мен жылан тәрізді өрнек', 'Жер асты, төменгі әлем'],
          ],
        })
      ) {
        complete('alt');
        await learn('alt');
      }
    });

  const sakaStele = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.map) {
        await say('note', NOTES.sakmap.x);
        return;
      }
      await say('note', 'Тас жазба. Парсы деректері сақтарды үш топқа бөлген. Олардың мекенін картадан белгіле.');
      if (await pzMap(puzzleHost)) {
        complete('map');
        await learn('sakmap');
      }
    });

  const sakaWar = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.war) {
        await say('note', 'Тасқа салынған сурет: Тұмар ханымның әскері Кирдің қолын жеңіп жатыр.');
        return;
      }
      await say('note', 'Таңбалы тас. Бетіндегі сурет бөлшектеніп кеткен. Оны қайта құрастыр.');
      if (await pzTiles(puzzleHost)) {
        complete('war');
        await say('note', 'Суретте Тұмар ханым ақ тұлпармен әскерін бастап келеді. Бұл шайқас туралы ханымның өзінен сұра.');
      }
    });

  const sakaMurt = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.murt) {
        await say('note', NOTES.murt.x);
        return;
      }
      await say('note', 'Мұртты қорған. Оның тас жалдары бір бағытқа қарап тұруы керек. Орналасу жүйесін шеш.');
      if (await pzRotate(puzzleHost)) {
        complete('murt');
        await learn('murt');
      }
    });

  const turkBilge = () =>
    run(async () => {
      const E = ev();
      if (!E.done.meet) {
        await say('bilge', 'Мен — Білге қаған. Түрік елінің қағанымын. Тәңірдей, тәңірден болған түрік Білге қаған — тасқа осылай жаздырдым.');
        await say('bilge', 'Інім Күлтегін жауынгер еді. Ол қайтқанда оған тас қойдырдым. Сол тастағы сөзді Түнектің көлеңкесі өшірмек.');
        await askUntil(
          'bilge',
          'Айтшы, Күлтегін маған кім болып келеді?',
          ['Інім, атақты қолбасшы', 'Әкем, бірінші қаған', 'Ұлым, мұрагер'],
          'Жоқ. Тастағы сөзді тағы бір оқы: «інім Күлтегін...»'
        );
        complete('meet', 'Тапсырмалар ашылды');
        await learn('bilge');
        await say('bilge', 'Тастағы руна жазуын оқы, балбалдарды тексер. Түркістанда Ясауи шәкірті күтіп тұр. Жәдігерлерімізді де жина.');
        return;
      }
      await say(
        'bilge',
        tasksDone(1) && allArts(1)
          ? 'Сен түрік жадын қайтардың. Порталға бар.'
          : 'Сөз — тасқа, тас мәңгілікке. Жұмысыңды жалғастыр.'
      );
    });

  const turkRunes = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.runes) {
        await say('note', 'Тасқа «Түрк» және «Тәңірі» сөздері қашалған. ' + NOTES.orkhon.x);
        return;
      }
      await say('note', 'Күлтегін ескерткіші. Мәрмәр тастың бетінде ұзын қатарлы руна жазуы бар. Көп бөлігін шаң басқан, бірақ екі сөз анық көрінеді.');
      if (await pzRunes(puzzleHost)) {
        complete('runes');
        await learn('orkhon');
      }
    });

  const turkBalbal = (id: string, i: number) =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      const t = [
        'Бірінші балбал. Қолында тостаған ұстаған адам бейнесі. Тастың беті шығысқа қарайды.',
        'Екінші балбал. Ол да шығысқа қарап тұр. Ескерткіштен бастап тастар бір қатарға тізілген.',
        'Үшінші балбал. Тізбек әрі қарай жалғасады. Көне түсінік бойынша әр тас батыр жеңген жауды бейнелейді.',
      ];
      await say('note', t[i]);
      if (!E.done[id]) {
        E.done[id] = true;
        sfx('ok');
      }
      if (E.done.b1 && E.done.b2 && E.done.b3 && !E.done.balbal) {
        complete('balbal');
        await learn('balbal');
      } else if (!E.done.balbal) {
        toast(`Балбал: ${['b1', 'b2', 'b3'].filter((k) => E.done[k]).length}/3`);
      }
    });

  const turkYasawi = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.chrono) {
        await say('yasawi', 'Хикмет айтады: білім — жарық. Жолың ашық болсын.');
        return;
      }
      await say('yasawi', 'Қош келдің Түркістанға! Бұл — Ұлы даланың рухани орталығы. Ұстазым Қожа Ахмет Ясауи хикметтерін осында айтқан.');
      await say('yasawi', 'Түнектің көлеңкесі шежіре парақтарын араластырып кетті. Оқиғаларды болған ретімен қой.');
      if (
        await pzOrder(puzzleHost, {
          title: 'Түрік дәуірінің шежіресі',
          intro: 'Оқиғаларды ең ертесінен бастап ретімен таңда.',
          items: [
            { t: 'Бумын қаған Түрік қағанатын құрды', y: '552' },
            { t: 'Қағанат Шығыс және Батыс болып бөлінді', y: '603' },
            { t: 'Екінші Шығыс түрік қағанаты құрылды', y: '682' },
            { t: 'Күлтегін ескерткіші орнатылды', y: '732' },
            { t: 'Түркістанда Ясауи кесенесі салына бастады', y: 'XIV ғ.' },
            { t: 'Вильгельм Томсен руна жазуын оқыды', y: '1893' },
          ],
        })
      ) {
        complete('chrono');
        await learn('yasawi');
      }
    });

  const khanKerey = () =>
    run(async () => {
      const E = ev();
      if (!E.done.meet) {
        await say('kerey', 'Сәлем, жас жолаушы! Мен — Керей, қасымдағы — Жәнібек.');
        await say('janibek', 'Біз Әбілқайыр хандығынан елімізді бастап шығып, Шу бойына, Қозыбасыға қоныстандық. Осылай жаңа мемлекет құрылды.');
        await askUntil(
          'kerey',
          'Ал айтшы, Қазақ хандығы қай жылы құрылды?',
          ['1465 жылы', '1240 жылы', '1731 жылы'],
          'Жоқ, тағы ойлан. Бұл XV ғасырдың ортасында болған.'
        );
        complete('meet', 'Тапсырмалар ашылды');
        await learn('khanate');
        await say('kerey', 'Енді Тәуке ханның ордасына бар. Әбілқайыр хан мен Қабанбай батыр да көмегіңді күтеді.');
        return;
      }
      await say(
        'kerey',
        tasksDone(2) && allArts(2)
          ? 'Сен еліміздің шежіресін сақтадың. Порталға бар.'
          : 'Ел бірлігі — ең үлкен күш. Жолың болсын!'
      );
    });

  const khanTauke = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.jargy) {
        await say('tauke', '«Жеті жарғы» — ел бірлігінің тірегі. Оны ұмытпа.');
        return;
      }
      await say('tauke', 'Мен — Тәуке ханмын. Қасымда — Төле би, Қазыбек би және Әйтеке би. Біз бірге «Жеті жарғыны» жаздық.');
      await say('kazybek', 'Ордаға бүгін бірнеше дау келді. Әр дауды «Жеті жарғының» тиісті бөлімі бойынша шеш.');
      if (
        await pzMatch(puzzleHost, {
          title: '«Жеті жарғы»: дауды шеш',
          intro: 'Әр дауды заңның бөлімімен сәйкестендір.',
          lh: 'Орда алдындағы дау',
          rh: '«Жеті жарғы» бөлімі',
          pairs: [
            ['Екі ауыл жайылым үшін таласты', 'Жер дауы'],
            ['Құдалық пен қалың мал туралы келісім бұзылды', 'Отбасы және неке заңы'],
            ['Жауға қарсы жасақ жинау керек', 'Әскери міндет'],
            ['Кісі өлімі үшін айып төлеу', 'Құн дауы'],
            ['Күйеуі қайтыс болған әйелдің тағдыры', 'Жесір дауы'],
          ],
        })
      ) {
        complete('jargy');
        await learn('jargy');
        await say('tole', 'Әділ шештің. Тура биде туған жоқ.');
      }
    });

  const khanAbylkhair = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.strategy) {
        await say('abylkhair', 'Бұланты мен Аңырақай — бірліктің жеңісі.');
        return;
      }
      await say('abylkhair', 'Мен — Әбілқайыр хан. 1723 жылы жоңғарлар күтпеген жерден шапты. Ел «Ақтабан шұбырынды» күйін кешті. Маған ақылың керек.');
      const steps = [
        {
          q: 'Ел ыдырап кетті. Алдымен не істейміз?',
          o: ['Үш жүздің басын қосып, ортақ қол жинау', 'Әр ру өз бетінше қорғансын', 'Жауға алым төлеп, бітім сұрау'],
          ok: 'Дұрыс! 1726 жылы Ордабасыда үш жүздің өкілдері жиналып, бірігуге бел буды. Мені бас қолбасшы етіп сайлады.',
          bad: 'Олай болса ел әлсірей береді. Біздің күшіміз — бірлікте.',
        },
        {
          q: 'Біріккен қол алғашқы ірі шайқасты қай жерде бергені жөн?',
          o: ['Бұланты өзенінің бойында, жау асып келетін жерде', 'Ашық құмды шөлде', 'Қаланың қамалының ішінде'],
          ok: 'Дұрыс! 1728 жылы Бұланты бойындағы шайқаста жау талқандалды. Ол жер «Қалмаққырылған» деп аталып кетті.',
          bad: 'Ол жерде атты әскеріміздің күші ашылмайды. Тағы ойлан.',
        },
        {
          q: 'Жеңістен кейін жауды қайда ығыстырамыз?',
          o: ['Іле алқабына қарай, Аңырақай тауларына', 'Каспий жағалауына', 'Ертіс бойына'],
          ok: 'Дұрыс! 1729 жылы Аңырақай шайқасында жоңғарлар жеңілді. Қабанбай батыр сол шайқасқа куә болуға шақырады.',
          bad: 'Жау шығыстан, Іле жақтан келді. Сол жаққа қарай ығыстыру керек.',
        },
      ];
      for (const s of steps) {
        for (;;) {
          const o = shuffle(s.o.map((t, i) => ({ t, ok: i === 0 })));
          const i = await choose('abylkhair', s.q, o.map((v) => v.t));
          if (o[i].ok) {
            sfx('ok');
            await say('abylkhair', s.ok);
            break;
          }
          sfx('bad');
          await say('abylkhair', s.bad);
        }
      }
      complete('strategy', 'Стратегиялық миссиялар орындалды');
      await learn('ordabasy');
    });

  const khanKabanbai = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.battle) {
        await say('kabanbai', 'Батыр туса — ел ырысы. Аман бол!');
        return;
      }
      await say('kabanbai', 'Мен — Қабанбай батырмын. Төбеден қара: алыстағы түтін — жау қосы. Шайқас басталмай тұрып, оқиғаның шежіресін бір ретке келтір.');
      if (
        await pzOrder(puzzleHost, {
          title: 'Жоңғар шапқыншылығының шежіресі',
          intro: 'Шайқасқа дейінгі және шайқас кезіндегі оқиғаларды ретімен қой.',
          items: [
            { t: 'Ақтабан шұбырынды, Алқакөл сұлама', y: '1723' },
            { t: 'Ордабасы жиыны', y: '1726' },
            { t: 'Бұланты шайқасы (Қалмаққырылған)', y: '1728' },
            { t: 'Аңырақай шайқасы', y: '1729' },
          ],
        })
      ) {
        await say('kabanbai', 'Аңырақай даласында екі қол кездесті. Бөгенбай, Наурызбай, Абылай сияқты батырлар жекпе-жекке шықты. Жау шегінді!');
        complete('battle', 'Шайқасқа куә болдың');
        await learn('anyrakay');
      }
    });

  const archKeeper = () =>
    run(async () => {
      const E = ev();
      if (!E.done.meet) {
        await say('archivist', 'Ой, қорқытып жібердің! Мен — Сәуле апай, осы архивтің мұрағатшысымын.');
        await say('archivist', 'Түнде мұнда көлеңкелер жүреді. Олар құжаттарды өшіріп жатыр. Сөрелердің арасында жылтырап тұрған парақтарды тап.');
        await say('archivist', 'Сонау бұрыштағы сейфте ең маңызды құжат жатыр, бірақ кодын ұмытып қалдым. Өткеннің дауыстарын тыңда. Олар саған көмектеседі.');
        complete('meet', 'Тапсырмалар ашылды');
        return;
      }
      await say(
        'archivist',
        tasksDone(3) && allArts(3)
          ? 'Құжаттардың бәрі аман! Есік ашылды, сынақтан өт, балам.'
          : 'Карточкалар картотекада, сейф бұрышта. Құжаттарды мұқият ізде.'
      );
    });

  const archBokeikhan = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      await say('bokeikhan', 'Мен — Әлихан Бөкейхан, дәлірек айтсам, менің естелігім. Бізді ұмыттырмақ болды, бірақ қағаз жанбайды.');
      await say('bokeikhan', 'Орынборда, жалпықазақ съезінде Алаш автономиясын жарияладық. Алаш Орда үкіметі құрылып, мені төраға етіп сайлады. Сол желтоқсанды ұмытпа.');
      await say('bokeikhan', 'Сейфтің коды — сол үкімет құрылған жыл.');
      if (!E.done.clue) {
        complete('clue', 'Естелік тыңдалды');
        await learn('alash');
      }
    });

  const archSafe = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.safe) {
        await say('note', 'Сейф бос. Ішіндегі құжат енді Сандықта сақтаулы.');
        return;
      }
      if (!E.done.clue) {
        await say('note', 'Ескі сейф. Төрт таңбалы код керек. Код туралы бір нәрсе білетін адам архивте болуы керек.');
      }
      if (
        await pzCode(puzzleHost, {
          title: 'Алаш сейфі',
          clue: 'Тұтқасына тырнақпен жазылған: «Үкіметіміз құрылған жыл». Төрт цифрды тер.',
          code: '1917',
        })
      ) {
        E.done.safe = true;
        E.got.alashdoc = true;
        sfx('get');
        resolveActiveQuest(S);
        const a = ERAS[3].arts[0];
        await say('art', `${a.n}. ${a.x2}`);
        toast('Сейф ашылды');
        checkEra();
        refresh();
      }
    });

  const archBaitursyn = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.people) {
        await say('baitursyn', '«Тіл — құрал». Ана тіліңді құрметте.');
        return;
      }
      await say('baitursyn', 'Мен — Ахмет Байтұрсынұлы. Біз қазақтың тілі мен ғылымына, саясатына жол салдық. Түнек есімдерімізді шатастырып кетті.');
      if (
        await pzMatch(puzzleHost, {
          title: 'Алаш зиялылары',
          intro: 'Әр тұлғаны оның еңбегімен сәйкестендір.',
          lh: 'Тұлға',
          rh: 'Еңбегі',
          pairs: [
            ['Әлихан Бөкейхан', 'Алаш Орда үкіметінің төрағасы'],
            ['Ахмет Байтұрсынұлы', '«Оқу құралы», қазақ әліпбиінің реформасы'],
            ['Міржақып Дулатұлы', '«Оян, қазақ!» кітабы (1909)'],
            ['Мағжан Жұмабаев', '«Шолпан» жыр жинағы'],
          ],
        })
      ) {
        complete('people');
        await learn('baitursyn');
      }
    });

  const archChrono = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.chrono) {
        await say('note', 'Картотека ретке келтірілді. Әр карточка өз орнында.');
        return;
      }
      await say('note', 'Картотека. Карточкалар шашылып жатыр. Оларды хронологиямен ретте.');
      if (
        await pzOrder(puzzleHost, {
          title: 'ХХ ғасыр картотекасы',
          intro: 'Карточкаларды ең ертесінен бастап ретімен таңда.',
          items: [
            { t: 'Алаш Орда үкіметі құрылды', y: '1917' },
            { t: 'Ашаршылық', y: '1931–1933' },
            { t: 'Саяси қуғын-сүргін', y: '1937–1938' },
            { t: 'Тың игеру басталды', y: '1954' },
            { t: 'Желтоқсан көтерілісі', y: '1986' },
            { t: 'Семей полигоны жабылды', y: '1991' },
          ],
        })
      ) {
        complete('chrono');
        await learn('soviet');
      }
    });

  const astAyaru = () =>
    run(async () => {
      const E = ev();
      if (!E.done.meet) {
        await say('ayaru', `Сәлем! Мен — Аяру, Астанадағы гидпін. Сен ${hn()} боларсың? Әл-Фараби сен туралы айтқан.`);
        await askUntil(
          'ayaru',
          'Біз тәуелсіз елдің елордасында тұрмыз. Тәуелсіздік қай күні жарияланды?',
          ['1991 жылы 16 желтоқсанда', '1986 жылы 17 желтоқсанда', '1995 жылы 30 тамызда'],
          'Жоқ. Ол күнді Тәуелсіздік күні ретінде тойлаймыз. Желтоқсанның ортасы, 1991 жыл.'
        );
        complete('meet', 'Тапсырмалар ашылды');
        await learn('indep');
        await say('ayaru', 'Рәміздер стендіне және Тәуелсіздік аллеясына бар. Түнек жақын жерде жасырынып жүр, абай бол!');
        return;
      }
      await say(
        'ayaru',
        E.done.upload
          ? 'Сен тарихты сақтап қалдың! Рахмет!'
          : E.done.boss
            ? 'Бәйтеректің ұшына көтеріл. Жәдігерлерді Бұлттық мұрағатқа жүкте!'
            : 'Барлық жәдігер жиналғанда Түнек өзі шығады.'
      );
    });

  const astSymbols = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.symbols) {
        await say('note', NOTES.symbols.x);
        return;
      }
      await say('note', 'Мемлекеттік рәміздер стенді. Сипаттамалар орнынан ауысып кеткен.');
      if (
        await pzMatch(puzzleHost, {
          title: 'Мемлекеттік рәміздер',
          intro: 'Әр рәмізді сипаттамасымен сәйкестендір.',
          lh: 'Рәміз',
          rh: 'Сипаттамасы',
          pairs: [
            ['Мемлекеттік Ту', 'Көгілдір түс, алтын күн, дала қыраны, ұлттық ою'],
            ['Мемлекеттік Елтаңба', 'Шаңырақ пен қанатты тұлпарлар'],
            ['Мемлекеттік Әнұран', '«Менің Қазақстаным» (2006)'],
            ['Ұлттық валюта', 'Теңге (1993)'],
          ],
        })
      ) {
        complete('symbols');
        await learn('symbols');
      }
    });

  const astModern = () =>
    run(async () => {
      if (!(await gate())) return;
      const E = ev();
      if (E.done.modern) {
        await say('note', NOTES.astana.x);
        return;
      }
      await say('note', 'Тәуелсіздік аллеясы. Тақтадағы жазуларды Түнек араластырып кеткен.');
      if (
        await pzOrder(puzzleHost, {
          title: 'Тәуелсіздік жылнамасы',
          intro: 'Оқиғаларды ең ертесінен бастап ретімен таңда.',
          items: [
            { t: 'Тәуелсіздік жарияланды', y: '1991' },
            { t: 'Теңге айналымға енді', y: '1993' },
            { t: 'Конституция қабылданды', y: '1995' },
            { t: 'Елорда Ақмолаға көшірілді', y: '1997' },
            { t: 'Елорда Астана деп аталды', y: '1998' },
            { t: 'Астанада EXPO-2017 көрмесі өтті', y: '2017' },
          ],
        })
      ) {
        complete('modern');
        await learn('astana');
        if (allArts(4)) toast('Түнек алаңға шықты!');
      }
    });

  const astBoss = () =>
    run(async () => {
      const E = ev();
      await say('kolben', 'Мен — Түнек. Кезінде адамзаттың ұмыт қалған естеліктерін мен сақтадым. Сендер оларды тастап кеттіңдер.');
      await say('kolben', 'Адамдар тарихқа немқұрайлы. Ендеше бәрін өшіремін. Мені тек жады тоқтата алады.');
      await say(other(), `${hn()}, қорықпа! Біз бес дәуірден өттік. Бәрін бірге еске түсірейік!`);
      const qs: QuizQuestion[] = [];
      Q.forEach((b) => qs.push(...shuffle(b).slice(0, 2)));
      const r = await quizBattle(puzzleHost, {
        foe: 'kolben',
        eyebrow: 'Финалдық тест · Final Boss Test',
        qs,
        need: 7,
      });
      S.final = Math.max(S.final || 0, r.pct);
      if (r.pass) {
        E.done.boss = true;
        sfx('portal');
        await say('kolben', `${r.pct}%... Сен шынымен есіңде сақтапсың. Демек, адамдар әлі ұмытпаған екен.`);
        await say('kolben', 'Мен жоюшы емес, сақтаушы болып жаралдым. Естеліктерді Бұлттық мұрағатқа жүкте. Енді оларды ешкім өшіре алмайды.');
        toast('Түнек жеңілді! Бәйтерекке бар.');
      } else {
        await say('kolben', `${r.pct}%. Жадың әлі әлсіз. Сандықтағы энциклопедияны оқып, маған қайта кел.`);
      }
    });

  const astUpload = () =>
    run(async () => {
      const E = ev();
      if (!E.done.boss) {
        await say('note', 'Бәйтерек. 97 метр биіктіктегі алтын шар — жаңа елорданың белгісі. Шардың ішінде Бұлттық мұрағаттың қақпасы бар, бірақ Түнектің көлеңкесі оны жауып тұр.');
        return;
      }
      if (E.done.upload) {
        openEnding();
        return;
      }
      await upload();
      E.done.upload = true;
      S.ended = true;
      save();
      openEnding();
    });

  const ACTIONS: Record<string, (balbalIndex?: number) => Promise<void>> = {
    sakaTomiris,
    sakaAltyn,
    sakaStele,
    sakaWar,
    sakaMurt,
    turkBilge,
    turkRunes,
    turkBalbal: (i = 0) => turkBalbal(['b1', 'b2', 'b3'][i], i),
    turkYasawi,
    khanKerey,
    khanTauke,
    khanAbylkhair,
    khanKabanbai,
    archKeeper,
    archBokeikhan,
    archSafe,
    archBaitursyn,
    archChrono,
    astAyaru,
    astSymbols,
    astModern,
    astBoss,
    astUpload,
  };

  /* ================= UPLOAD + ENDING ================= */
  function upload(): Promise<void> {
    return new Promise((res) => {
      const list: Array<{ e: string; n: string }> = [];
      ERAS.forEach((e) => e.arts.forEach((a) => list.push({ e: e.name, n: a.n })));
      const sh = puzzleHost.openPz(
        `<div class="eyebrow">Cloud Archive</div><h2>Бұлттық мұрағатқа жүктеу</h2><p>Бес дәуірден жиналған ${list.length} жәдігер «Сандық Шежіреге» жүктеліп жатыр.</p><ul class="rows up">${list
          .map(
            (x, i) =>
              `<li id="u${i}"><div style="flex:1"><b>${esc(x.n)}</b><span>${esc(x.e)}</span><div class="bar"><i></i></div></div><em>Күтуде</em></li>`
          )
          .join('')}</ul><div class="foot"><span class="st" id="pzst">Жүктелуде…</span></div>`,
        true
      );
      let i = 0;
      const tick = () => {
        if (destroyed) return;
        if (i >= list.length) {
          const st = sh.querySelector('#pzst');
          if (st) st.textContent = 'Барлық жәдігер сақталды!';
          sfx('portal');
          window.setTimeout(() => {
            puzzleHost.closePz();
            res();
          }, 900);
          return;
        }
        const li = sh.querySelector('#u' + i) as HTMLElement;
        li.scrollIntoView({ block: 'nearest' });
        const bar = li.querySelector('.bar i') as HTMLElement;
        const em = li.querySelector('em') as HTMLElement;
        bar.style.width = '100%';
        em.textContent = 'Жүктелуде';
        window.setTimeout(() => {
          li.classList.add('done');
          em.textContent = 'Сақталды';
          sfx('ok');
          i++;
          tick();
        }, reduced ? 80 : 330);
      };
      window.setTimeout(tick, 400);
    });
  }

  function openEnding() {
    const rows = ERAS.map((e, i) => {
      const sc = i < 4 ? ev(i).score : S.final;
      return `<li class="done"><div><b>${i + 1}. ${esc(e.name)}</b><span>${e.arts.length} жәдігер · ${esc(e.short)}</span></div><em>${
        sc == null ? '—' : sc + '%'
      }</em></li>`;
    }).join('');
    openPanel(
      `<div class="eyebrow">Жарық қайтарылды</div><h2>Тарих сақталды!</h2>
      <p>${esc(hn())} бес дәуірден өтіп, ${totalArts()} жәдігерді Бұлттық мұрағатқа жүктеді. Түнек қайтадан естеліктердің сақтаушысына айналды.</p>
      <div class="eyebrow" style="margin-top:10px">Өлшенетін нәтиже (KPI)</div><div class="big">${S.final || 0}%</div><p style="margin-top:4px">Финалдық тест нәтижесі. Мақсат — 70% және одан жоғары. ${
        (S.final || 0) >= 70 ? 'Мақсатқа жеттің!' : ''
      }</p>
      <h3>Дәуірлер бойынша нәтиже</h3><ul class="rows">${rows}</ul>
      <div class="cards3"><div><b>Академиялық нәтиже</b><span>ҰБТ мен мемлекеттік емтиханға дайындық, тарихты терең түсіну.</span></div><div><b>Тұлғалық нәтиже</b><span>Патриотизм, тарихи эмпатия және ұлттық сананың бекуі.</span></div><div><b>Сандық мұра</b><span>Қазақ тіліндегі сапалы, заманауи білім қоры.</span></div></div>
      <div class="slogan">Өткенін таныған ұрпақ қана болашағын нық құра алады!</div>
      <div class="foot"><button class="ghost" id="eMap" type="button">Әлемдер картасы</button><button class="cta" id="eNew" type="button">Жаңа ойын</button></div>`,
      true
    );
    $('eMap').onclick = () => openMap();
    $('eNew').onclick = () => {
      closePanel();
      newGame();
    };
  }

  /* ================= PANELS ================= */
  const panel = $('panel');
  const sheet = $('sheet');
  let mapOpen = false;
  function openPanel(html: string, wide?: boolean | 'xwide') {
    sheet.className = 'sheet parch' + (wide === 'xwide' ? ' xwide' : wide ? ' wide' : '');
    sheet.innerHTML = html;
    panel.hidden = false;
    sheet.scrollTop = 0;
  }
  function closePanel() {
    panel.hidden = true;
    mapOpen = false;
  }
  const onPanelClick = (e: MouseEvent) => {
    if (e.target === panel) closePanel();
  };
  panel.addEventListener('click', onPanelClick);

  let invTab: 'arts' | 'notes' | 'res' = 'arts';
  function openInv() {
    const tab = (k: 'arts' | 'notes' | 'res', t: string) =>
      `<button type="button" data-t="${k}" aria-pressed="${invTab === k}">${t}</button>`;
    let body = '';
    if (invTab === 'arts') {
      body = ERAS.map(
        (e, i) =>
          `<h3>${i + 1}. ${esc(e.name)}</h3><ul class="rows">${e.arts
            .map((a) =>
              ev(i).got[a.id]
                ? `<li class="done"><div><b>${esc(a.n)}</b><span>${esc(a.x2)}</span></div><em>Бар</em></li>`
                : `<li class="off"><div><b>Белгісіз жәдігер</b><span>${i < S.unlocked ? 'Әлі табылған жоқ.' : 'Дәуір әлі ашылмаған.'}</span></div><em>Жоқ</em></li>`
            )
            .join('')}</ul>`
      ).join('');
    } else if (invTab === 'notes') {
      body = ERAS.map((e, i) => {
        const ks = Object.keys(NOTES).filter((k) => NOTES[k].e === i);
        return `<h3>${i + 1}. ${esc(e.name)}</h3><ul class="rows">${ks
          .map((k) =>
            S.notes[k]
              ? `<li class="done"><div><b>${esc(NOTES[k].t)}</b><span>${esc(NOTES[k].x)}</span></div></li>`
              : `<li class="off"><div><b>Ашылмаған жазба</b><span>Тапсырмаларды орындағанда ашылады.</span></div></li>`
          )
          .join('')}</ul>`;
      }).join('');
    } else {
      body = `<ul class="rows">${ERAS.map((e, i) => {
        const sc = i < 4 ? ev(i).score : S.final;
        return `<li class="${sc != null && sc >= 70 ? 'done' : i < S.unlocked ? '' : 'off'}"><div><b>${i + 1}. ${esc(
          e.name
        )}</b><span>${i < 4 ? 'Дәуір сынағы' : 'Финалдық тест (KPI ≥ 70%)'}</span></div><em>${
          sc == null ? 'Өтпеген' : sc + '%'
        }</em></li>`;
      }).join('')}</ul><p style="margin-top:10px">Жәдігерлер: ${totalArts()} / ${ARTS_N}. Энциклопедия: ${
        Object.keys(S.notes).length
      } / ${Object.keys(NOTES).length}.</p>`;
    }
    openPanel(
      `<div class="eyebrow">Жабдықтар</div><h2>Сандық Шежіре</h2><p>Табылған тарихи жәдігерлер мен энциклопедиялық мәліметтер осында сақталады.</p><div class="tabs">${tab(
        'arts',
        'Жәдігерлер'
      )}${tab('notes', 'Энциклопедия')}${tab('res', 'Нәтижелер')}</div>${body}<div class="foot"><span></span><button class="cta" id="pClose" type="button">Жабу</button></div>`,
      true
    );
    sheet.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((b) => {
      b.onclick = () => {
        invTab = b.dataset.t as 'arts' | 'notes' | 'res';
        openInv();
      };
    });
    $('pClose').onclick = closePanel;
  }

  const mapPreviewCache: Record<number, string> = {};
  function renderEraPreview(eraIdx: number): string {
    if (mapPreviewCache[eraIdx]) return mapPreviewCache[eraIdx];
    const era = ERAS[eraIdx];
    const world = eraIdx === S.era && WD ? WD : buildWorld(eraIdx);
    const out = document.createElement('canvas');
    out.width = era.w;
    out.height = era.h;
    const oc = out.getContext('2d')!;
    oc.drawImage(world.g, 0, 0);
    for (const st of world.statics) {
      oc.drawImage(st.spr, Math.round(st.x - st.ox), Math.round(st.y - st.oy));
    }
    if (era.portal) {
      const [px, py] = era.portal;
      oc.strokeStyle = 'rgba(47,214,195,0.8)';
      oc.lineWidth = 2;
      oc.beginPath();
      oc.ellipse(px, py, 18, 8, 0, 0, Math.PI * 2);
      oc.stroke();
    }
    const url = out.toDataURL('image/png');
    mapPreviewCache[eraIdx] = url;
    return url;
  }

  let resetArm = false;
  function openMap(initialEraIdx = S.era, initialPinId?: string) {
    let viewEra = initialEraIdx < S.unlocked ? initialEraIdx : S.era;
    let selectedPinId = initialPinId || '';

    const renderMapModal = () => {
      const era = ERAS[viewEra];
      const E = ev(viewEra);
      const quests = getEraQuests(S, viewEra);
      const activeQ = quests.find((q) => q.status === 'active') || null;
      const landmarks = LANDMARKS.filter((l) => l.eraIdx === viewEra && !(l.kind === 'portal' && era.portal));

      if (!selectedPinId) {
        selectedPinId = activeQ?.id || quests[0]?.id || landmarks[0]?.id || '';
      }

      const selQuest: QuestItem | undefined = quests.find((q) => q.id === selectedPinId);
      const selLandmark: LandmarkItem | undefined = !selQuest ? landmarks.find((l) => l.id === selectedPinId) : undefined;
      const selX = selQuest ? selQuest.x : selLandmark?.x;
      const selY = selQuest ? selQuest.y : selLandmark?.y;

      const eraTabs = ERAS.map((e, i) => {
        const open = i < S.unlocked;
        const cur = i === S.era;
        const sc = i < 4 ? ev(i).score : S.final;
        const tag = !open ? '🔒' : cur ? 'Осындасың' : sc != null && sc >= 70 ? '✅' : 'Ашық';
        return `<button type="button" class="wmap-era${open ? '' : ' lock'}" data-era="${i}" aria-pressed="${i === viewEra}" ${
          open ? '' : 'disabled'
        }><span>${i + 1}. ${esc(e.name)}</span><small>${tag}</small></button>`;
      }).join('');

      const pinIcon = (q: QuestItem) => {
        if (q.status === 'done') return '✅';
        if (q.status === 'active') return '🔄';
        if (q.status === 'locked') return '🔒';
        if (q.kind === 'portal') return '🌀';
        if (q.kind === 'sub') return '◆';
        return '📍';
      };

      const questPinsHtml = quests
        .map((q) => {
          const left = ((q.x / era.w) * 100).toFixed(2);
          const top = ((q.y / era.h) * 100).toFixed(2);
          const cls = [
            'wpin',
            q.status,
            q.kind === 'portal' ? 'portal' : q.kind === 'sub' ? 'sub' : '',
            q.id === selectedPinId ? 'sel' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return `<button type="button" class="${cls}" data-pin="${esc(q.id)}" style="left:${left}%;top:${top}%" title="${esc(
            q.title
          )}" aria-label="${esc(q.title)}">${pinIcon(q)}</button>`;
        })
        .join('');

      const landmarkPinsHtml = landmarks
        .map((l) => {
          const left = ((l.x / era.w) * 100).toFixed(2);
          const top = ((l.y / era.h) * 100).toFixed(2);
          const cls = `wpin landmark${l.id === selectedPinId ? ' sel' : ''}`;
          return `<button type="button" class="${cls}" data-pin="${esc(l.id)}" style="left:${left}%;top:${top}%" title="${esc(
            l.title
          )}" aria-label="${esc(l.title)}">🏛</button>`;
        })
        .join('');

      const playerHtml =
        viewEra === S.era
          ? `<div class="wpin-player" style="left:${((S.x / era.w) * 100).toFixed(2)}%;top:${((S.y / era.h) * 100).toFixed(
              2
            )}%" title="Сіздің орныңыз (${Math.round(S.x)}, ${Math.round(S.y)})"><img src="${WHO[S.hero].img}" alt="" /></div>`
          : '';

      const svgRoute =
        viewEra === S.era && activeQ
          ? `<line x1="${S.x}" y1="${S.y}" x2="${activeQ.x}" y2="${activeQ.y}" stroke="#2fd6c3" stroke-width="2.5" stroke-dasharray="6 4" stroke-opacity="0.9" />`
          : '';
      const svgSel =
        selX != null && selY != null
          ? `<circle cx="${selX}" cy="${selY}" r="18" fill="none" stroke="#fff3c4" stroke-width="2" stroke-dasharray="4 3" />`
          : '';

      let detailHtml = '';
      if (selQuest) {
        const st = STATUS_LABEL[selQuest.status];
        const distMeters = viewEra === S.era ? Math.round(Math.hypot(selQuest.x - S.x, selQuest.y - S.y) / 8) : null;
        const canActivate = viewEra === S.era && selQuest.status === 'pending';
        detailHtml = `<div class="wmap-detail">
          <div class="wmap-detail-head">
            <h4>${esc(selQuest.title)}</h4>
            <span class="wmap-status ${selQuest.status}">${st.icon} ${st.text}</span>
          </div>
          <p>${esc(selQuest.desc)}</p>
          ${selQuest.lockReason ? `<p style="color:#7a2a22;font-weight:700">Шарты: ${esc(selQuest.lockReason)}</p>` : ''}
          <div class="wmap-meta">
            <span>Координат: (${Math.round(selQuest.x)}, ${Math.round(selQuest.y)})</span>
            ${distMeters !== null ? `<span>Қашықтық: ${distMeters} м</span>` : ''}
            ${
              canActivate
                ? `<button type="button" class="cta" id="mActivate" style="padding:6px 12px;font-size:12px">Осы тапсырмаға бағыттау</button>`
                : selQuest.status === 'active'
                  ? `<span>Қазір компас осы нүктеге бағыттауда</span>`
                  : ''
            }
          </div>
        </div>`;
      } else if (selLandmark) {
        const distMeters = viewEra === S.era ? Math.round(Math.hypot(selLandmark.x - S.x, selLandmark.y - S.y) / 8) : null;
        detailHtml = `<div class="wmap-detail">
          <div class="wmap-detail-head">
            <h4>🏛 ${esc(selLandmark.title)}</h4>
            <span class="wmap-status">Тарихи орын</span>
          </div>
          <p>${esc(selLandmark.desc)}</p>
          <div class="wmap-meta">
            <span>Координат: (${Math.round(selLandmark.x)}, ${Math.round(selLandmark.y)})</span>
            ${distMeters !== null ? `<span>Қашықтық: ${distMeters} м</span>` : ''}
          </div>
        </div>`;
      }

      const renderQuestCard = (q: QuestItem) => {
        const st = STATUS_LABEL[q.status];
        const dist = viewEra === S.era ? `${Math.round(Math.hypot(q.x - S.x, q.y - S.y) / 8)} м` : '';
        return `<button type="button" class="wmap-qcard ${q.status}${q.id === selectedPinId ? ' sel' : ''}" data-qcard="${esc(q.id)}">
          <div class="wmap-qtop">
            <span>${st.icon} ${st.text}</span>
            <span class="wmap-qmeta">${dist}</span>
          </div>
          <div class="wmap-qtitle">${esc(q.title)}</div>
        </button>`;
      };

      const mainQuests = quests.filter((q) => q.kind === 'main' || q.kind === 'portal');
      const subQuests = quests.filter((q) => q.kind === 'sub');

      const previewSrc = renderEraPreview(viewEra);
      const travelBtn =
        viewEra !== S.era
          ? `<button type="button" class="cta" id="mTravel">Осы дәуірге өту</button>`
          : '';
      const scoreBadge =
        viewEra < 4 && E.score != null
          ? `Сынақ: ${E.score}%`
          : viewEra === 4 && S.final != null
            ? `Финал: ${S.final}%`
            : '';

      openPanel(
        `<div class="wmap-head">
          <div>
            <div class="eyebrow">Интерактивті карта · ${esc(era.period)} ${scoreBadge ? '· ' + esc(scoreBadge) : ''}</div>
            <h2>${viewEra + 1}. ${esc(era.name)} — ${esc(era.place)}</h2>
          </div>
          <button class="cta" id="pClose" type="button">Ойынға қайту</button>
        </div>
        <div class="wmap-eras">${eraTabs}</div>
        <div class="wmap-grid">
          <div class="wmap-main">
            <div class="wmap-stage" style="aspect-ratio:${era.w} / ${era.h}">
              <img class="wmap-img" src="${previewSrc}" alt="${esc(era.name)} картасы" />
              <svg class="wmap-svg" viewBox="0 0 ${era.w} ${era.h}" preserveAspectRatio="none">${svgRoute}${svgSel}</svg>
              <div class="wmap-pins">${landmarkPinsHtml}${questPinsHtml}${playerHtml}</div>
            </div>
            <div class="wmap-legend">
              <span>👤 Сіз</span>
              <span>🔄 Орындалуда</span>
              <span>📍 Орындалмаған</span>
              <span>✅ Орындалды</span>
              <span>🔒 Қолжетімді емес</span>
              <span>◆ Жәдігер</span>
              <span>🏛 Тарихи орын</span>
              <span>🌀 Портал</span>
            </div>
            ${detailHtml}
          </div>
          <div class="wmap-side">
            <h3>Негізгі тапсырмалар</h3>
            ${mainQuests.map(renderQuestCard).join('')}
            <h3>Қосымша тапсырмалар (Жәдігерлер)</h3>
            ${subQuests.map(renderQuestCard).join('')}
          </div>
        </div>
        <div class="foot">
          <button class="ghost" id="mReset" type="button">Прогресті тазалау</button>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${travelBtn}
            <button class="cta" id="pCloseBottom" type="button">Ойынға қайту</button>
          </div>
        </div>`,
        'xwide'
      );
      mapOpen = true;

      sheet.querySelectorAll<HTMLButtonElement>('.wmap-era').forEach((b) => {
        b.onclick = () => {
          const i = +(b.dataset.era || 0);
          if (i < S.unlocked) {
            viewEra = i;
            selectedPinId = '';
            renderMapModal();
          }
        };
      });

      sheet.querySelectorAll<HTMLButtonElement>('[data-pin]').forEach((b) => {
        b.onclick = () => {
          selectedPinId = b.dataset.pin || '';
          renderMapModal();
        };
      });

      sheet.querySelectorAll<HTMLButtonElement>('[data-qcard]').forEach((b) => {
        b.onclick = () => {
          const qid = b.dataset.qcard || '';
          selectedPinId = qid;
          if (viewEra === S.era) {
            const q = quests.find((item) => item.id === qid);
            if (q && q.status === 'pending') {
              setActiveQuest(S, S.era, qid);
              save();
              refresh();
            }
          }
          renderMapModal();
        };
      });

      const activateBtn = sheet.querySelector<HTMLButtonElement>('#mActivate');
      if (activateBtn && selQuest) {
        activateBtn.onclick = () => {
          if (setActiveQuest(S, S.era, selQuest.id)) {
            save();
            refresh();
            toast(`Бағыт: ${selQuest.title}`);
            renderMapModal();
          }
        };
      }

      const trBtn = sheet.querySelector<HTMLButtonElement>('#mTravel');
      if (trBtn) {
        trBtn.onclick = () => {
          closePanel();
          if (viewEra !== S.era) void travel(viewEra);
        };
      }

      $('pClose').onclick = closePanel;
      $('pCloseBottom').onclick = closePanel;
      resetArm = false;
      $('mReset').onclick = () => {
        if (!resetArm) {
          resetArm = true;
          $('mReset').textContent = 'Растау: бәрін өшіру';
          return;
        }
        try {
          localStorage.removeItem(SAVE);
        } catch {
          // ignore
        }
        closePanel();
        newGame();
      };
    };

    renderMapModal();
  }

  function openAuthors() {
    const authors = [
      {
        name: 'Баймырза Айгерім',
        role: 'Топбасшысы',
        img: '/assets/aistudio/WhatsApp_Image_2026-11-23_at_22.42.15_1b4c3fa1.jpeg',
        codeRole:
          'Жобаның жалпы архитектурасы мен үйлестірілуі, 5 дәуірдің сюжеттік ағыны, тапсырмалар тізбегі (eras.ts) және порталдар мен финалдық миссияның өту логикасын жоспарлау.',
      },
      {
        name: 'Бітібай Санжар',
        role: 'Өнім жасаушы',
        img: '/assets/aistudio/WhatsApp_Image_2026-11-23_at_22.33.52_04cf11da.jpeg',
        codeRole:
          '2D ойын қозғалтқышын (iqazynaEngine.ts), Canvas рендеринг жүйесін, кейіпкер қозғалысы мен коллизияны, барлық интерактивті басқатырғыштарды (puzzles.ts) және Web Audio домбыра/қобыз синтезаторын (audio.ts) бағдарламалау.',
      },
      {
        name: 'Барат Асель',
        role: 'Ақпарат жинаушы',
        img: '/assets/aistudio/WhatsApp_Image_2026-11-23_at_22.34.08_d0a0ec90.jpeg',
        codeRole:
          'Тарихи деректер базасын (data.ts), 5 дәуір бойынша энциклопедия жазбаларын (NOTES), викторина сұрақтары банкін (Q), жәдігер сипаттамалары мен кейіпкер диалогтарын дайындау.',
      },
      {
        name: 'Бекзұлда Арайлым',
        role: 'Дизайнер',
        img: '/assets/aistudio/WhatsApp_Image_2026-11-23_at_22.34.22_305448ea.jpeg',
        codeRole:
          'Пиксел-арт кейіпкерлер мен сәулет спрайттарын (sprites.ts), 5 дәуірдің түс палитрасын, пергамент стильді модальді терезелер мен UI/UX визуалды жүйесін (index.css) безендіру.',
      },
      {
        name: 'Ағали Нұрғали',
        role: 'Тестілеуші',
        img: '/assets/aistudio/WhatsApp_Image_2026-11-23_at_22.42.45_a1b87818.jpeg',
        codeRole:
          'Барлық 5 дәуірдегі тапсырмалар мен мини-ойындарды тексеру, карта шекаралары мен соқтығысу нүктелерін, прогресс сақтау жүйесін (localStorage) және тест сұрақтарының дәлдігін тестілеу.',
      },
    ];

    const listHtml = authors
      .map(
        (a, idx) => `
      <li class="author">
        <div class="author-photo">
          <img src="${a.img}" alt="${esc(a.name)}" referrerPolicy="no-referrer" />
        </div>
        <div class="author-body">
          <div class="author-head">
            <span class="author-name">${idx + 1}. ${esc(a.name)}</span>
            <span class="author-role">${esc(a.role)}</span>
          </div>
          <div class="author-desc"><b>Кодтағы рөлі:</b> ${esc(a.codeRole)}</div>
        </div>
      </li>`
      )
      .join('');

    openPanel(
      `<div class="eyebrow">Жоба командасы</div>
      <h2>Авторлар</h2>
      <p>«IQazyna» білім беру 2D ойынын жасаған команда мүшелері және олардың жобадағы рөлдері:</p>
      <ul class="authors">${listHtml}</ul>
      <div class="supervisor">
        <small>Ғылыми жетекші</small>
        <b>Халикова Гулира Заманбековна</b>
      </div>
      <div class="foot"><span></span><button class="cta" id="pClose" type="button">Жабу</button></div>`,
      true
    );
    $('pClose').onclick = closePanel;
  }

  function openAbout() {
    openPanel(
      `<div class="eyebrow">Жоба сипаттамасы</div>
      <h2>IQazyna — ойын туралы</h2>
      <p><b>IQazyna</b> — Қазақстан тарихын интерактивті түрде меңгеруге арналған 2D пиксел-арт шытырман оқу ойыны.</p>
      <h3>Ойын мақсаты</h3>
      <p>Ежелгі естеліктерді өшірмек болған Түнекке қарсы тұрып, бес тарихи дәуірдегі жоғалған жәдігерлер мен деректерді жинап, «Сандық Шежіреге» сақтау.</p>
      <h3>Қамтылған 5 дәуір</h3>
      <ul class="rows">
        <li><div><b>1. Сақ кезеңі (Есік қорғаны)</b><span>Тұмар ханым, Алтын адам, сақ тайпаларының картасы және мұртты қорғандар.</span></div><em>б.з.б. VII–III ғ.</em></li>
        <li><div><b>2. Түрік қағанаты (Орхон және Түркістан)</b><span>Білге қаған, Күлтегін ескерткіші, руна жазуы және Ясауи мұрасы.</span></div><em>VI–VIII ғ.</em></li>
        <li><div><b>3. Қазақ хандығы</b><span>Керей мен Жәнібек, «Жеті жарғы», Ордабасы, Бұланты және Аңырақай шайқастары.</span></div><em>XV–XVIII ғ.</em></li>
        <li><div><b>4. Кеңестік дәуір (Мемлекеттік архив)</b><span>Алаш Орда зиялылары, архив құжаттары, XX ғасыр шежіресі.</span></div><em>XX ғ.</em></li>
        <li><div><b>5. Қазіргі Қазақстан (Астана)</b><span>Тәуелсіздік рәміздері, Бәйтерек, Түнекпен финалдық сынақ және Бұлттық мұрағат.</span></div><em>1991–бүгін</em></li>
      </ul>
      <h3>Білім беру нәтижесі</h3>
      <p>Ойын мектеп оқушылары мен студенттерге ҰБТ мен емтихандарға дайындалуға, хронология мен тарихи тұлғаларды есте сақтауға көмектеседі. Дәуір порталдары мен финалдық сынақтан өту межесі — 70%.</p>
      <div class="foot"><span></span><button class="cta" id="pClose" type="button">Жабу</button></div>`,
      true
    );
    $('pClose').onclick = closePanel;
  }

  function openGuide() {
    openPanel(
      `<div class="eyebrow">Ойыншыға көмек</div>
      <h2>Ойнау нұсқаулығы</h2>
      <p>Ойынды бастау үшін кейіпкерді (Қайсар немесе Қазына) таңдап, <b>«Жаңа ойын»</b> батырмасын басыңыз.</p>
      <h3>Басқару пернелері</h3>
      <div class="guide-keys">
        <div class="guide-key"><b>WASD / Бағыттауыштар</b><span>Кейіпкерді карта бойынша жүргізу (телефонда — экрандағы джойстик).</span></div>
        <div class="guide-key"><b>E / Space / Enter</b><span>Кейіпкермен сөйлесу, тапсырманы ашу немесе жәдігерді алу.</span></div>
        <div class="guide-key"><b>I — Сандық</b><span>Табылған жәдігерлерді, энциклопедияны және нәтижелерді көру.</span></div>
        <div class="guide-key"><b>M — Карта</b><span>Ашылған дәуірлер арасында жылдам ауысу.</span></div>
      </div>
      <h3>Өту тәртібі</h3>
      <ul class="rows">
        <li><div><b>1-қадам · Алғашқы кездесу</b><span>Әр дәуірде алдымен басты тарихи тұлғамен сөйлесіңіз — сонда сол дәуірдің тапсырмалары мен жәдігерлері ашылады.</span></div></li>
        <li><div><b>2-қадам · Тапсырмалар мен жәдігерлер</b><span>Алтын белгі (<b>!</b>) тұрған нысандарға жақындап, басқатырғыштарды шешіңіз. Жылтырап тұрған 3 жәдігерді жинаңыз.</span></div></li>
        <li><div><b>3-қадам · Дәуір порталы</b><span>Барлық тапсырма орындалып, жәдігерлер табылған соң порталға барып, кемінде 70% жинап келесі дәуірге өтіңіз.</span></div></li>
        <li><div><b>4-қадам · Финал</b><span>Астанада Түнекпен финалдық сынақтан өтіп, барлық жәдігерді Бәйтерек арқылы Бұлттық мұрағатқа жүктеңіз.</span></div></li>
      </ul>
      <div class="foot"><span></span><button class="cta" id="pClose" type="button">Түсінікті</button></div>`,
      true
    );
    $('pClose').onclick = closePanel;
  }

  function toggleQuestsPanel() {
    const wrap = $('tasksWrap');
    const nextOpen = wrap.hidden;
    wrap.hidden = !nextOpen;
    $('eraChip').setAttribute('aria-expanded', String(nextOpen));
    $('bQuests').setAttribute('aria-expanded', String(nextOpen));
    $('eraToggleLabel').textContent = nextOpen ? 'Тапсырмалар ▴' : 'Тапсырмалар ▾';
  }

  $('bInv').onclick = () => {
    if (!busy) openInv();
  };
  $('bQuests').onclick = () => {
    if (!busy) toggleQuestsPanel();
  };
  $('bMap').onclick = () => {
    if (!busy) openMap();
  };
  $('compass').onclick = () => {
    if (!busy) {
      const aq = resolveActiveQuest(S);
      openMap(S.era, aq?.id);
    }
  };
  $('bSnd').onclick = () => {
    audio.init();
    audio.resume();
    toggleSound();
  };
  $('eraChip').onclick = () => {
    toggleQuestsPanel();
  };

  /* ================= ERA PORTAL ================= */
  async function portalAct() {
    const i = S.era;
    const E = ev();
    if (!(tasksDone(i) && allArts(i))) {
      const left = ERAS[i].tasks.filter((t) => !E.done[t.id]).length;
      const al = ERAS[i].arts.filter((a) => !E.got[a.id]).length;
      await say('note', `Уақыт порталы жабық. Қалған тапсырма: ${left}. Табылмаған жәдігер: ${al}.`);
      return;
    }
    if (E.score != null && E.score >= 70) {
      await say('note', i + 1 < ERAS.length ? `Портал ашық. Келесі дәуір — ${ERAS[i + 1].name}.` : '');
      void travel(i + 1);
      return;
    }
    await say('shadow', 'Мен — Түнектің көлеңкесі. Бұл дәуірдің жадын алып кетпек едім. Білімің жетсе, өтесің.');
    const r = await quizBattle(puzzleHost, {
      foe: 'shadow',
      eyebrow: `${ERAS[i].name} · дәуір сынағы`,
      qs: shuffle(Q[i]).slice(0, 5),
      need: 4,
    });
    E.score = Math.max(E.score || 0, r.pct);
    if (r.pass) {
      S.unlocked = Math.max(S.unlocked, i + 2);
      sfx('portal');
      resolveActiveQuest(S);
      save();
      refresh();
      await say('shadow', `${r.pct}%... Көлеңке шегінді. Портал ашылды.`);
      toast('Келесі дәуірдің порталы ашылды!');
    } else {
      await say('shadow', `${r.pct}%. Жеткіліксіз. Энциклопедияны оқып, қайта кел.`);
    }
  }

  /* ================= WORLD STATE + TRAVEL ================= */
  let WD: WorldData | null = null;
  const trail: Array<[number, number, Facing]> = [];

  function buildWorld(i: number): WorldData {
    let seed = 1000 + i * 977;
    const rng = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const e = ERAS[i];
    const g = document.createElement('canvas');
    g.width = e.w;
    g.height = e.h;
    const c = g.getContext('2d')!;
    const W: WorldData = {
      w: e.w,
      h: e.h,
      statics: [],
      obs: [],
      dyn: [],
      lamps: [],
      g,
      c,
      flies: [],
    };
    e.build(W, c, rng);
    W.flies = Array.from({ length: 36 }, () => ({
      x: rng() * e.w,
      y: 80 + rng() * (e.h - 90),
      p: rng() * 7,
      g: rng() < 0.35,
    }));
    return W;
  }

  function enterEra(i: number, resume: boolean) {
    S.era = i;
    WD = buildWorld(i);
    if (!resume) {
      S.x = ERAS[i].spawn[0];
      S.y = ERAS[i].spawn[1];
    }
    trail.length = 0;
    audio.setMode(i);
    refresh();
    save();
  }

  async function travel(i: number) {
    if (busy) return;
    busy = true;
    sfx('portal');
    $('fade').classList.add('on');
    await sleep(reduced ? 50 : 500);
    enterEra(i, false);
    await sleep(reduced ? 50 : 250);
    $('fade').classList.remove('on');
    busy = false;
    eraIntro();
  }

  function eraIntro() {
    const E = ev();
    if (E.intro) return;
    void run(async () => {
      const e = ERAS[S.era];
      if (S.era === 0) {
        await say('farabi', `Қош келдің, ${hn()}! Мен — Әл-Фараби. Сені мен ${P[other()].name} осы порталдан шақырдым.`);
        await say(
          'farabi',
          'Түнек кезінде адамзаттың ұмыт қалған естеліктерін сақтаған жаратылыс еді. Адамдардың немқұрайлылығына ренжіп, енді Қазақстан мен әлемнің тарихи құндылықтарын біржола жоймақ.'
        );
        await say(
          'farabi',
          'Сендердің миссияларың — жоғалған деректерді тауып, бұлттық технологиялар арқылы «Сандық Шежіреге» сақтау. Бес дәуір күтіп тұр.'
        );
      }
      for (const l of e.intro) await say('farabi', l);
      E.intro = true;
    });
  }

  /* ================= HUD ================= */
  function objective() {
    const activeQ = resolveActiveQuest(S);
    if (activeQ) return `🔄 ${activeQ.title}`;
    if (S.ended && S.era === 4) return 'Тарих сақталды! Кез келген дәуірге оралуға болады.';
    return 'Тарих сақталды!';
  }

  function refresh() {
    if (!S.started) return;
    const e = ERAS[S.era];
    const quests = getEraQuests(S, S.era);
    resolveActiveQuest(S);
    $('eraName').textContent = `${S.era + 1}-дәуір · ${e.name}`;
    $('eraSub').textContent = e.place;
    $('obj').textContent = objective();
    $('gem').textContent = `◆ ${totalArts()}/${ARTS_N}`;

    const doneCount = quests.filter((q) => q.status === 'done').length;
    $('qCount').textContent = `${doneCount}/${quests.length}`;

    const renderRow = (q: QuestItem) => {
      const st = STATUS_LABEL[q.status];
      return `<div class="qrow ${q.status}">
        <button type="button" class="qrow-btn" data-qact="${esc(q.id)}">
          <span class="qrow-ico" aria-hidden="true">${st.icon}</span>
          <span class="qrow-text">
            <span class="qrow-title">${esc(q.title)}</span>
            <span class="qrow-st">${st.text}</span>
          </span>
        </button>
        <button type="button" class="qrow-map" data-qmap="${esc(q.id)}" title="Картадан көрсету">Карта</button>
      </div>`;
    };

    const mainQ = quests.filter((q) => q.kind === 'main' || q.kind === 'portal');
    const subQ = quests.filter((q) => q.kind === 'sub');
    const tasksEl = $('tasks');
    tasksEl.innerHTML =
      `<div class="qsec">Негізгі тапсырмалар</div>` +
      mainQ.map(renderRow).join('') +
      `<div class="qsec">Қосымша тапсырмалар (Жәдігерлер)</div>` +
      subQ.map(renderRow).join('');

    tasksEl.querySelectorAll<HTMLButtonElement>('[data-qact]').forEach((b) => {
      b.onclick = () => {
        const qid = b.dataset.qact || '';
        const q = quests.find((item) => item.id === qid);
        if (!q) return;
        if (q.status === 'locked') {
          toast(q.lockReason || 'Бұл тапсырма әлі қолжетімді емес');
          return;
        }
        if (q.status === 'pending') {
          if (setActiveQuest(S, S.era, qid)) {
            save();
            refresh();
            toast(`Бағыт: ${q.title}`);
          }
          return;
        }
        openMap(S.era, q.id);
      };
    });

    tasksEl.querySelectorAll<HTMLButtonElement>('[data-qmap]').forEach((b) => {
      b.onclick = (evClick) => {
        evClick.stopPropagation();
        const qid = b.dataset.qmap || '';
        const q = quests.find((item) => item.id === qid);
        if (q && q.status === 'pending') {
          setActiveQuest(S, S.era, qid);
          save();
          refresh();
        }
        openMap(S.era, qid);
      };
    });
  }

  /* ================= INTERACTION ================= */
  function nearest(): Spot | null {
    const e = ERAS[S.era];
    const E = ev();
    const L: Spot[] = e.spots(E).map((s) => ({
      x: s.x,
      y: s.y,
      r: s.r,
      label: s.label,
      mark: s.mark,
      mx: s.mx,
      my: s.my,
      act: () => {
        const fn = ACTIONS[s.actionKey];
        if (fn) void fn(s.balbalIndex);
      },
    }));
    if (e.portal) {
      const pass = E.score != null && E.score >= 70;
      const ready = tasksDone(S.era) && allArts(S.era);
      const [px, py] = e.portal;
      L.push({
        x: px,
        y: py,
        r: 30,
        label: pass ? 'Кіру' : ready ? 'Сынақ' : 'Қарау',
        act: () => {
          if (pass) void travel(S.era + 1);
          else void run(portalAct);
        },
      });
    }
    if (E.done.meet) {
      for (const a of e.arts) {
        if (!a.hidden && !E.got[a.id] && a.x != null && a.y != null) {
          L.push({
            x: a.x,
            y: a.y,
            r: 18,
            label: 'Алу',
            act: () =>
              void run(async () => {
                E.got[a.id] = true;
                sfx('get');
                resolveActiveQuest(S);
                await say('art', `${a.n}. ${a.x2}`);
                checkEra();
                refresh();
              }),
          });
        }
      }
    }
    let best: Spot | null = null;
    let bd = 1e9;
    for (const it of L) {
      const d = Math.hypot(S.x - it.x, S.y - it.y);
      if (d < it.r && d < bd) {
        bd = d;
        best = it;
      }
    }
    return best;
  }

  function blocked(x: number, y: number): boolean {
    const e = ERAS[S.era];
    if (x < 8 || y < 8 || x > e.w - 8 || y > e.h - 6) return true;
    if (e.block && e.block(x, y)) return true;
    if (WD) {
      for (const o of WD.obs) {
        if (o.r) {
          if (x > o.r[0] - 3 && x < o.r[2] + 3 && y > o.r[1] && y < o.r[3] + 3) return true;
        } else {
          const dx = (x - o.x) / (o.rx + 3);
          const dy = (y - o.y) / (o.ry + 2);
          if (dx * dx + dy * dy < 1) return true;
        }
      }
    }
    for (const n of e.npcs) {
      if (npcOn(n)) {
        const dx = (x - n.x) / 8;
        const dy = (y - n.y + 1) / 5;
        if (dx * dx + dy * dy < 1) return true;
      }
    }
    return false;
  }

  /* ================= INPUT ================= */
  const keys = new Set<string>();
  const jv = { x: 0, y: 0 };
  const uiOpen = () => !pz.hidden || !panel.hidden || !$('title').hidden;
  const GK = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'Space', 'Enter'];

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !panel.hidden) {
      closePanel();
      return;
    }
    if (e.code === 'KeyM' && !e.repeat && mapOpen && !panel.hidden) {
      closePanel();
      return;
    }
    if (!$('title').hidden && panel.hidden && pz.hidden && (e.code === 'Enter' || e.code === 'Space') && !e.repeat) {
      e.preventDefault();
      if (!$('bCont').hidden) $('bCont').click();
      else $('bNew').click();
      return;
    }
    if (!S.started || uiOpen()) return;
    if (busy) {
      if (pick) {
        const n = '1234'.indexOf(e.key);
        if (n >= 0) {
          e.preventDefault();
          pick(n);
        }
        return;
      }
      if (['KeyE', 'Space', 'Enter'].includes(e.code) && !e.repeat) {
        e.preventDefault();
        advance();
      }
      return;
    }
    if (e.code === 'KeyI') {
      openInv();
      return;
    }
    if (e.code === 'KeyM') {
      openMap();
      return;
    }
    if (GK.includes(e.code)) {
      e.preventDefault();
      if (['KeyE', 'Space', 'Enter'].includes(e.code)) {
        if (!e.repeat) {
          const n = nearest();
          if (n) n.act();
        }
      } else {
        keys.add(e.code);
      }
    }
  };
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
  const onBlur = () => keys.clear();

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  const joy = $('joy');
  const knob = $('knob');
  let jid: number | null = null;
  const jmove = (e: PointerEvent) => {
    const r = joy.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    const m = 34;
    if (d > m) {
      dx *= m / d;
      dy *= m / d;
    }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    jv.x = dx / m;
    jv.y = dy / m;
  };
  joy.addEventListener('pointerdown', (e) => {
    jid = e.pointerId;
    joy.setPointerCapture(jid);
    jmove(e);
  });
  joy.addEventListener('pointermove', (e) => {
    if (e.pointerId === jid) jmove(e);
  });
  const jend = (e: PointerEvent) => {
    if (e.pointerId === jid) {
      jid = null;
      jv.x = 0;
      jv.y = 0;
      knob.style.transform = '';
    }
  };
  joy.addEventListener('pointerup', jend);
  joy.addEventListener('pointercancel', jend);
  if (window.matchMedia('(pointer: coarse)').matches) joy.hidden = false;
  const onTouchPointer = (e: PointerEvent) => {
    if (e.pointerType === 'touch') joy.hidden = false;
  };
  window.addEventListener('pointerdown', onTouchPointer, { passive: true });
  $('act').onclick = () => {
    const n = nearest();
    if (n && !busy) n.act();
  };

  /* ================= RENDER ================= */
  const cv = $<HTMLCanvasElement>('cv');
  const ctx = cv.getContext('2d')!;
  const buf = document.createElement('canvas');
  const b = buf.getContext('2d')!;
  const dark = document.createElement('canvas');
  const dk = dark.getContext('2d')!;
  let VW = 240;
  let VH = 160;
  let SC = 3;
  let cvScale = 3;

  function resize() {
    const r = root.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    SC = Math.max(2, Math.min(5, Math.round(Math.min(r.width, r.height) / 215)));
    VW = Math.max(1, Math.ceil(r.width / SC));
    VH = Math.max(1, Math.ceil(r.height / SC));
    buf.width = dark.width = VW;
    buf.height = dark.height = VH;
    cv.width = Math.max(1, Math.round(r.width * dpr));
    cv.height = Math.max(1, Math.round(r.height * dpr));
    cvScale = SC * dpr;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  resize();

  let face: Facing = 'down';
  let moving = false;
  let last = 0;
  let lastLabel: string | null = null;
  let ff: Facing = 'down';

  function marker(c: CanvasRenderingContext2D, x: number, y: number, t: number, col?: string | null) {
    const yy = Math.round(y - 27 + Math.sin(t * 4) * 1.5);
    const xx = Math.round(x);
    c.fillStyle = '#172536';
    c.fillRect(xx - 1, yy - 4, 3, 9);
    c.fillRect(xx - 4, yy - 1, 9, 3);
    c.fillRect(xx - 3, yy - 2, 7, 5);
    c.fillRect(xx - 2, yy - 3, 5, 7);
    c.fillStyle = col || '#f3dc98';
    c.fillRect(xx - 2, yy - 1, 5, 3);
    c.fillRect(xx - 1, yy - 2, 3, 5);
    c.fillRect(xx, yy - 3, 1, 7);
    c.fillRect(xx - 3, yy, 7, 1);
    c.fillStyle = '#172536';
    c.fillRect(xx, yy - 2, 1, 3);
    c.fillRect(xx, yy + 2, 1, 1);
  }

  function drawArt(c: CanvasRenderingContext2D, a: EraArtifact, t: number) {
    const x = a.x || 0;
    const ay = a.y || 0;
    const yy = Math.round(ay - 7 + Math.sin(t * 3 + x) * 1.5);
    const pul = 0.5 + 0.5 * Math.sin(t * 2.4);
    c.fillStyle = `rgba(243,220,152,${0.18 + 0.14 * pul})`;
    c.beginPath();
    c.ellipse(x, ay, 8, 3.5, 0, 0, 7);
    c.fill();
    if (S.era === 3) {
      c.fillStyle = '#efe6cf';
      c.fillRect(x - 4, yy - 4, 8, 9);
      c.fillStyle = '#b9ad92';
      c.fillRect(x - 3, yy - 2, 6, 1);
      c.fillRect(x - 3, yy, 6, 1);
      c.fillRect(x - 3, yy + 2, 4, 1);
      c.fillStyle = '#a8322c';
      c.fillRect(x + 1, yy + 3, 2, 2);
    } else {
      c.fillStyle = '#d9b45a';
      c.fillRect(x - 1, yy - 4, 2, 8);
      c.fillRect(x - 2, yy - 3, 4, 6);
      c.fillRect(x - 3, yy - 1, 6, 2);
      c.fillStyle = '#fff3c4';
      c.fillRect(x - 1, yy - 2, 1, 2);
    }
    if (Math.sin(t * 6 + ay) > 0.6) {
      c.fillStyle = '#fff3c4';
      c.fillRect(x + 4, yy - 5, 1, 1);
      c.fillRect(x - 5, yy + 2, 1, 1);
    }
  }

  let lastCompTitle = '';
  let lastCompDist = '';
  let lastCompNear = false;

  function frame(ts: number) {
    if (destroyed) return;
    const t = ts / 1000;
    const dt = Math.min(0.05, t - last || 0);
    last = t;
    if (!WD) {
      rafId = requestAnimationFrame(frame);
      return;
    }
    const e = ERAS[S.era];
    const E = ev();
    const activeQ = S.started ? resolveActiveQuest(S) : null;
    const compEl = $('compass');
    if (S.started && !busy && !uiOpen()) {
      let dx = jv.x;
      let dy = jv.y;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) dx -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) dx += 1;
      if (keys.has('ArrowUp') || keys.has('KeyW')) dy -= 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) dy += 1;
      const d = Math.hypot(dx, dy);
      moving = d > 0.15;
      if (moving) {
        const k = (Math.min(1, d) / d) * 66 * dt;
        dx *= k;
        dy *= k;
        if (!blocked(S.x + dx, S.y)) S.x += dx;
        if (!blocked(S.x, S.y + dy)) S.y += dy;
        face = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
        const lt = trail[trail.length - 1];
        if (!lt || Math.hypot(lt[0] - S.x, lt[1] - S.y) > 1.5) {
          trail.push([S.x, S.y, face]);
          if (trail.length > 40) trail.shift();
        }
      }
      const n = nearest();
      const lab = n ? n.label : null;
      if (lab !== lastLabel) {
        lastLabel = lab;
        const a = $('act');
        a.hidden = !lab;
        if (lab) a.innerHTML = esc(lab) + (joy.hidden ? '<small>E пернесі</small>' : '');
      }
      if (activeQ) {
        const qdx = activeQ.x - S.x;
        const qdy = activeQ.y - S.y;
        const qdist = Math.hypot(qdx, qdy);
        const deg = (Math.atan2(qdy, qdx) * 180) / Math.PI + 90;
        const near = qdist < 95;
        const distTxt = qdist < 26 ? 'Жақын маңда!' : `${Math.round(qdist / 8)} м`;
        compEl.hidden = false;
        if (near !== lastCompNear) {
          lastCompNear = near;
          compEl.classList.toggle('near', near);
        }
        $('compArrow').style.transform = `rotate(${deg.toFixed(1)}deg)`;
        if (activeQ.title !== lastCompTitle) {
          lastCompTitle = activeQ.title;
          $('compTitle').textContent = activeQ.title;
        }
        if (distTxt !== lastCompDist) {
          lastCompDist = distTxt;
          $('compDist').textContent = distTxt;
        }
      } else {
        compEl.hidden = true;
      }
    } else {
      moving = false;
      compEl.hidden = true;
      if (lastLabel !== null) {
        lastLabel = null;
        $('act').hidden = true;
      }
    }

    const cx = e.w > VW ? Math.max(0, Math.min(e.w - VW, Math.round(S.x - VW / 2))) : Math.round((e.w - VW) / 2);
    const cy = e.h > VH ? Math.max(0, Math.min(e.h - VH, Math.round(S.y - VH / 2))) : Math.round((e.h - VH) / 2);
    b.fillStyle = e.bg;
    b.fillRect(0, 0, VW, VH);
    b.save();
    b.translate(-cx, -cy);
    b.drawImage(WD.g, 0, 0);
    const pul = 0.5 + 0.5 * Math.sin(t * 2.4);

    if (e.portal) {
      const [px, py] = e.portal;
      const open = E.score != null && E.score >= 70;
      if (S.era !== 0) {
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2;
          b.fillStyle = k % 2 ? '#7c8794' : '#59636f';
          b.fillRect((px + Math.cos(a) * 24 - 2) | 0, (py + Math.sin(a) * 11 - 2) | 0, 4, 4);
        }
      }
      if (open) {
        b.fillStyle = `rgba(47,214,195,${0.25 + 0.25 * pul})`;
        b.beginPath();
        b.ellipse(px, py, 20, 9, 0, 0, 7);
        b.fill();
        b.strokeStyle = `rgba(243,220,152,${0.5 + 0.4 * pul})`;
        b.lineWidth = 1;
        b.beginPath();
        b.ellipse(px, py, 14 + pul * 4, 6 + pul * 2, 0, 0, 7);
        b.stroke();
        b.fillStyle = `rgba(47,214,195,${0.12 + 0.1 * pul})`;
        b.fillRect(px - 12, py - 40, 24, 40);
      } else {
        b.strokeStyle = `rgba(47,214,195,${0.15 + 0.15 * pul})`;
        b.lineWidth = 1;
        b.beginPath();
        b.ellipse(px, py, 18, 8, 0, 0, 7);
        b.stroke();
      }
    }

    const list: Array<{ y: number; d: () => void }> = WD.statics.map((o) => ({
      y: o.y,
      d: () => b.drawImage(o.spr, Math.round(o.x - o.ox), Math.round(o.y - o.oy)),
    }));

    for (const o of WD.dyn) {
      if (o.fire) {
        list.push({
          y: o.y,
          d: () => {
            b.fillStyle = '#4a2e1a';
            b.fillRect(o.x - 5, o.y - 2, 10, 3);
            for (let k = 0; k < 6; k++) {
              const f = Math.sin(t * 12 + k * 1.7);
              b.fillStyle = k < 2 ? '#ffd36a' : k < 4 ? '#f08a3a' : '#c8402a';
              b.fillRect(o.x - 3 + k, o.y - 4 - (((k % 3) + 2 + f * 1.5) | 0), 2, 3 + ((f + 1) | 0));
            }
          },
        });
      }
      if (o.smoke) {
        list.push({
          y: o.y,
          d: () => {
            for (let k = 0; k < 6; k++) {
              const q = (t * 0.25 + k / 6) % 1;
              b.fillStyle = `rgba(70,60,60,${0.45 * (1 - q)})`;
              b.beginPath();
              b.arc(o.x + Math.sin(q * 6 + k) * 4, o.y - q * 50, 3 + q * 8, 0, 7);
              b.fill();
            }
          },
        });
      }
      if (o.fountain) {
        list.push({
          y: o.y,
          d: () => {
            b.fillStyle = 'rgba(0,0,0,.2)';
            b.beginPath();
            b.ellipse(o.x, o.y + 2, 24, 8, 0, 0, 7);
            b.fill();
            b.fillStyle = '#b9b4a6';
            b.beginPath();
            b.ellipse(o.x, o.y, 23, 8, 0, 0, 7);
            b.fill();
            b.fillStyle = '#4fa6c9';
            b.beginPath();
            b.ellipse(o.x, o.y, 19, 6, 0, 0, 7);
            b.fill();
            for (let k = 0; k < 7; k++) {
              const q = (t * 1.4 + k / 7) % 1;
              b.fillStyle = `rgba(220,245,255,${1 - q})`;
              b.fillRect((o.x + Math.cos(k) * q * 10) | 0, (o.y - 14 + q * q * 14 - (1 - q) * 6) | 0, 1, 2);
            }
            b.fillStyle = '#dff4ff';
            b.fillRect(o.x - 1, o.y - 16, 2, 14);
          },
        });
      }
      if (o.shaft) {
        list.push({
          y: 470,
          d: () => {
            b.fillStyle = `rgba(150,190,255,${0.06 + 0.03 * pul})`;
            b.beginPath();
            b.moveTo(o.x - 8, o.y);
            b.lineTo(o.x + 8, o.y);
            b.lineTo(o.x + 40, o.y + 150);
            b.lineTo(o.x + 10, o.y + 150);
            b.fill();
          },
        });
      }
    }

    for (const n of e.npcs) {
      if (npcOn(n)) {
        const p = P[n.k];
        list.push({
          y: n.y,
          d: () => {
            if (p.ghost) {
              b.globalAlpha = 0.7 + 0.2 * Math.sin(t * 3 + n.x);
              if (n.k !== 'kolben') {
                b.fillStyle = 'rgba(47,214,195,.18)';
                b.beginPath();
                b.ellipse(n.x, n.y - 6, 10, 13, 0, 0, 7);
                b.fill();
              }
            }
            person(b, n.x, n.y + (p.ghost ? Math.sin(t * 2) * 1 : 0), p, 0, 'down');
            b.globalAlpha = 1;
          },
        });
      }
    }

    if (E.done.meet) {
      for (const a of e.arts) {
        if (!a.hidden && !E.got[a.id]) list.push({ y: a.y || 0, d: () => drawArt(b, a, t) });
      }
    }

    const fol = trail.length > 14 ? trail[trail.length - 14] : null;
    if (fol) {
      if (moving) ff = fol[2];
      list.push({
        y: fol[1],
        d: () => person(b, fol[0], fol[1], P[other()], moving ? 1 + (Math.floor(t * 8 + 1) % 2) : 0, ff),
      });
    }
    list.push({
      y: S.y,
      d: () => person(b, S.x, S.y, P[S.hero], moving ? 1 + (Math.floor(t * 8) % 2) : 0, face),
    });
    list.sort((p, q) => p.y - q.y).forEach((o) => o.d());

    for (const f of WD.flies) {
      const a = 0.5 + 0.5 * Math.sin(t * 1.7 + f.p * 3);
      const col = e.fx[f.g ? 1 : 0].replace('A', (a * 0.75).toFixed(2));
      b.fillStyle = col;
      b.fillRect(Math.round(f.x + Math.sin(t * 0.5 + f.p) * 8), Math.round(f.y + Math.cos(t * 0.4 + f.p) * 5), 1, 1);
    }
    b.restore();

    if (e.dark) {
      dk.globalCompositeOperation = 'source-over';
      dk.clearRect(0, 0, VW, VH);
      dk.fillStyle = 'rgba(6,4,10,.9)';
      dk.fillRect(0, 0, VW, VH);
      dk.globalCompositeOperation = 'destination-out';
      const hole = (x: number, y: number, r: number) => {
        const g = dk.createRadialGradient(x - cx, y - cy, r * 0.2, x - cx, y - cy, r);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        dk.fillStyle = g;
        dk.beginPath();
        dk.arc(x - cx, y - cy, r, 0, 7);
        dk.fill();
      };
      hole(S.x, S.y - 6, 62 + Math.sin(t * 7) * 1.5);
      WD.lamps.forEach((l) => hole(l[0], l[1], l[2] || 40));
      e.npcs.forEach((n) => {
        if (npcOn(n) && P[n.k].ghost) hole(n.x, n.y - 6, 30);
      });
      if ((E.score ?? 0) >= 70 && e.portal) hole(e.portal[0], e.portal[1], 40);
      if (activeQ) {
        const qd = Math.hypot(activeQ.x - S.x, activeQ.y - S.y);
        if (qd < 115) {
          hole(activeQ.x, activeQ.y - 4, 24 + (1 - qd / 115) * 20);
        }
      }
      b.drawImage(dark, 0, 0);
      b.save();
      b.translate(-cx, -cy);
      if (E.done.meet) {
        for (const a of e.arts) {
          if (!a.hidden && !E.got[a.id] && a.x != null && a.y != null && Math.sin(t * 3 + a.x) > 0.2) {
            b.fillStyle = '#fff3c4';
            b.fillRect(a.x, a.y - 12, 1, 1);
            b.fillRect(a.x - 1, a.y - 11, 3, 1);
            b.fillRect(a.x, a.y - 10, 1, 1);
          }
        }
      }
      b.restore();
    } else if (WD.lamps.length) {
      b.save();
      b.translate(-cx, -cy);
      WD.lamps.forEach((l) => {
        const g = b.createRadialGradient(l[0], l[1], 2, l[0], l[1], 26);
        g.addColorStop(0, `rgba(255,180,90,${0.25 + 0.08 * Math.sin(t * 9)})`);
        g.addColorStop(1, 'rgba(255,180,90,0)');
        b.fillStyle = g;
        b.beginPath();
        b.arc(l[0], l[1], 26, 0, 7);
        b.fill();
      });
      b.restore();
    }

    if (S.started) {
      b.save();
      b.translate(-cx, -cy);
      for (const sp of e.spots(E)) {
        if (sp.mark) marker(b, sp.mx ?? sp.x, sp.my ?? sp.y, t, sp.label === 'Шайқас' ? '#ff8a6a' : null);
      }
      if (e.portal && tasksDone(S.era) && allArts(S.era) && !((E.score ?? 0) >= 70)) {
        marker(b, e.portal[0], e.portal[1] - 8, t, '#9ff0e2');
      }
      if (activeQ) {
        const qdx = activeQ.x - S.x;
        const qdy = activeQ.y - S.y;
        const qdist = Math.hypot(qdx, qdy);
        const pulse = 0.5 + 0.5 * Math.sin(t * 4);
        // Active task ground indicator ring
        b.strokeStyle = `rgba(47,214,195,${0.45 + 0.35 * pulse})`;
        b.lineWidth = 1;
        b.beginPath();
        b.ellipse(activeQ.x, activeQ.y + 1, 10 + pulse * 4, 4.5 + pulse * 1.5, 0, 0, Math.PI * 2);
        b.stroke();

        // Proximity light effect when close to target
        if (qdist < 110) {
          const prox = 1 - qdist / 110;
          const auraR = 22 + prox * 14 + pulse * 4;
          const aura = b.createRadialGradient(activeQ.x, activeQ.y - 2, 2, activeQ.x, activeQ.y - 2, auraR);
          aura.addColorStop(0, `rgba(243,220,152,${(0.32 * prox + 0.1 * pulse).toFixed(2)})`);
          aura.addColorStop(0.55, `rgba(47,214,195,${(0.22 * prox).toFixed(2)})`);
          aura.addColorStop(1, 'rgba(47,214,195,0)');
          b.fillStyle = aura;
          b.beginPath();
          b.arc(activeQ.x, activeQ.y - 2, auraR, 0, Math.PI * 2);
          b.fill();

          // Gentle floating target arrow above active target
          const ay = Math.round(activeQ.y - 21 - pulse * 2);
          const ax = Math.round(activeQ.x);
          b.fillStyle = '#172536';
          b.fillRect(ax - 3, ay - 3, 7, 2);
          b.fillRect(ax - 2, ay - 1, 5, 2);
          b.fillRect(ax - 1, ay + 1, 3, 2);
          b.fillStyle = '#2fd6c3';
          b.fillRect(ax - 2, ay - 2, 5, 1);
          b.fillRect(ax - 1, ay - 1, 3, 2);
          b.fillRect(ax, ay + 1, 1, 1);
        }
      }
      b.restore();

      // Off-screen directional edge indicator pointing toward active target
      if (activeQ && !busy && !uiOpen()) {
        const sx = activeQ.x - cx;
        const sy = activeQ.y - cy;
        if (sx < 8 || sx > VW - 8 || sy < 24 || sy > VH - 8) {
          const vx = sx - VW / 2;
          const vy = sy - VH / 2;
          const maxW = VW / 2 - 12;
          const maxH = VH / 2 - 26;
          const scale = Math.min(
            vx !== 0 ? maxW / Math.abs(vx) : 999,
            vy !== 0 ? maxH / Math.abs(vy) : 999
          );
          const ex = Math.round(VW / 2 + vx * scale);
          const ey = Math.round(Math.max(26, VH / 2 + vy * scale));
          const ang = Math.atan2(activeQ.y - S.y, activeQ.x - S.x);
          b.save();
          b.translate(ex, ey);
          b.rotate(ang);
          b.fillStyle = '#081425';
          b.beginPath();
          b.moveTo(7, 0);
          b.lineTo(-5, -5);
          b.lineTo(-3, 0);
          b.lineTo(-5, 5);
          b.closePath();
          b.fill();
          b.fillStyle = '#f3dc98';
          b.strokeStyle = '#2fd6c3';
          b.lineWidth = 1;
          b.beginPath();
          b.moveTo(5, 0);
          b.lineTo(-4, -3.5);
          b.lineTo(-2, 0);
          b.lineTo(-4, 3.5);
          b.closePath();
          b.fill();
          b.stroke();
          b.restore();
        }
      }
    }

    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(cvScale, 0, 0, cvScale, 0, 0);
    ctx.drawImage(buf, 0, 0);
    rafId = requestAnimationFrame(frame);
  }

  /* ================= BOOT ================= */
  const heroes = $('heroes');
  function heroButtons() {
    heroes.innerHTML = '';
    (['qaisar', 'qazyna'] as HeroKey[]).forEach((k) => {
      const bt = document.createElement('button');
      bt.type = 'button';
      bt.className = 'hero';
      bt.setAttribute('aria-pressed', String(k === S.hero));
      bt.innerHTML = `<img alt="" src="${WHO[k].img}">${P[k].name}`;
      bt.onclick = () => {
        S.hero = k;
        Array.from(heroes.children).forEach((c) => c.setAttribute('aria-pressed', String(c === bt)));
      };
      heroes.appendChild(bt);
    });
  }

  function startPlay(resume: boolean) {
    audio.init();
    audio.resume();
    audio.setEnabled(S.sound !== false);
    $('bSnd').setAttribute('aria-pressed', String(audio.on));
    $('bSnd').textContent = audio.on ? 'Дыбыс' : 'Дыбыссыз';
    S.started = true;
    $('title').hidden = true;
    $('hud').hidden = false;
    const openQuestsByDefault = window.innerWidth >= 960;
    $('tasksWrap').hidden = !openQuestsByDefault;
    $('eraChip').setAttribute('aria-expanded', String(openQuestsByDefault));
    $('bQuests').setAttribute('aria-expanded', String(openQuestsByDefault));
    $('eraToggleLabel').textContent = openQuestsByDefault ? 'Тапсырмалар ▴' : 'Тапсырмалар ▾';
    enterEra(S.era, resume);
    if (!resume) eraIntro();
    else if (!ev().intro) eraIntro();
  }

  function newGame() {
    const h = S.hero;
    S = S0();
    S.hero = h;
    startPlay(false);
  }

  $('bNew').onclick = () => newGame();
  $('bCont').onclick = () => {
    const d = loadSave();
    if (d) {
      S = d;
      startPlay(true);
    } else {
      newGame();
    }
  };
  $('bAuthors').onclick = () => openAuthors();
  $('bAbout').onclick = () => openAbout();
  $('bGuide').onclick = () => openGuide();

  const saved = loadSave();
  if (saved && saved.started) {
    $('bCont').hidden = false;
    $('bNew').className = 'line';
    S.hero = saved.hero || 'qaisar';
  }
  heroButtons();
  WD = buildWorld(0);
  S.x = ERAS[0].spawn[0];
  S.y = ERAS[0].spawn[1];
  rafId = requestAnimationFrame(frame);

  return () => {
    destroyed = true;
    cancelAnimationFrame(rafId);
    ro.disconnect();
    if (typer !== null) clearInterval(typer);
    clearTimeout(toastT);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('pointerdown', onTouchPointer);
    panel.removeEventListener('click', onPanelClick);
    dlg.removeEventListener('click', advance);
    audio.destroy();
  };
}
