import type { EraProgress, EraSpec } from './types';
import {
  E_,
  mountains,
  path,
  put,
  specks,
  sprBaiterek,
  sprBalbal,
  sprBanner,
  sprBench,
  sprBuildRow,
  sprCabinet,
  sprCamel,
  sprDesk,
  sprFlag,
  sprGlobe,
  sprHorse,
  sprKultegin,
  sprLamp,
  sprMausoleum,
  sprMonument,
  sprMound,
  sprPebble,
  sprPetro,
  sprPoplar,
  sprSafe,
  sprShelf,
  sprSpears,
  sprStand,
  sprStele,
  sprTent,
  sprThrone,
  sprTree,
  sprWarTent,
  sprYurt,
  tiles,
} from './sprites';

export const allArtsInEra = (era: EraSpec, E: EraProgress) => era.arts.every((a) => E.got[a.id]);

export const ERAS: EraSpec[] = [
  {
    id: 'saka',
    name: 'Сақ кезеңі',
    place: 'Есік қорғаны',
    period: 'б.з.б. VII–III ғасырлар',
    short: 'Ежелгі жәдігерлер мен қорғандар.',
    w: 704,
    h: 480,
    spawn: [92, 412],
    portal: [645, 236],
    fx: ['rgba(47,214,195,A)', 'rgba(243,220,152,A)'],
    bg: '#0b1c30',
    artName: '«Аң стилі» бұйымдарын',
    tasks: [
      { id: 'meet', t: 'Тұмар ханыммен сөйлес' },
      { id: 'map', t: 'Сақ тайпаларының мекенін картада белгіле' },
      { id: 'alt', t: 'Алтын адамның «Үш әлем» символын талда' },
      { id: 'war', t: 'Кир мен Томирис соғысының бейнесін құрастыр' },
      { id: 'murt', t: 'Мұртты қорғанның орналасу жүйесін шеш' },
    ],
    arts: [
      { id: 'deer', x: 330, y: 168, n: 'Алтын бұғы', x2: 'Аяғын бүгіп жатқан бұғы — сақтардың «аң стиліндегі» ең танымал бейнесі. Ол күнмен және жаңарумен байланыстырылады.' },
      { id: 'barys', x: 528, y: 402, n: 'Қар барысы бейнеленген қаптырма', x2: 'Барыс — Жетісу сақтары жиі бейнелеген жыртқыш. Алтын адамның бас киімінде де барыстар бар.' },
      { id: 'griffin', x: 150, y: 112, n: 'Самұрық (грифон) мүсіні', x2: 'Құс тұмсықты, арыстан денелі қиял-ғажайып аң. Көне аңыздарда грифондар алтын қазынаны күзетеді.' },
    ],
    npcs: [
      { k: 'tomiris', x: 250, y: 318 },
      { k: 'altyn', x: 400, y: 262 },
    ],
    intro: [
      'Бірінші аялдама — Сақ дәуірі. Біз Жетісудағы Есік қорғанының қасындамыз.',
      'Тұмар ханымды тап. Ол саған не істеу керегін айтады. Тапсырмаларды орындап, «аң стиліндегі» үш бұйымды жина.',
    ],
    block: (x, y) => y < 62 + 10 * Math.sin(x / 45) + 13,
    build(W, c, rng) {
      const w = W.w;
      const h = W.h;
      tiles(c, w, h, ['#2c4a44', '#31524a', '#294640'], 8, rng);
      specks(c, w, h, 1500, ['#44695a', '#44695a', '#7d7a4c', '#d9b45a', '#b9cfe0'], rng);
      [
        [
          [90, 410],
          [180, 350],
          [250, 332],
          [330, 292],
          [400, 280],
          [520, 252],
          [640, 248],
        ],
        [
          [250, 332],
          [160, 262],
          [122, 242],
        ],
        [
          [400, 280],
          [500, 340],
          [572, 380],
        ],
        [
          [250, 332],
          [256, 170],
        ],
      ].forEach((p) => path(c, p, ['#5b4e46', '#66574a'], 10, rng));
      c.fillStyle = '#16243f';
      c.fillRect(0, 0, w, 50);
      mountains(c, w, 50, 17, ['#c9d6e6', '#9fb0c8'], '#3d4d70', '#2c3956', rng);
      for (let x = 0; x < w; x++) {
        const y = (62 + 10 * Math.sin(x / 45)) | 0;
        c.fillStyle = '#3d463f';
        c.fillRect(x, y - 9, 1, 19);
        c.fillStyle = '#1d5873';
        c.fillRect(x, y - 7, 1, 15);
        c.fillStyle = '#2b7d95';
        c.fillRect(x, y - 4, 1, 7);
        if ((x * 7) % 13 === 0) {
          c.fillStyle = '#7fd0d8';
          c.fillRect(x, y - 3 + ((x * 5) % 6), 2, 1);
        }
      }
      for (let i = 0; i < 14; i++) {
        const t = i / 13;
        c.fillStyle = i % 2 ? '#8b8f96' : '#6f747c';
        c.fillRect((593 + t * 52) | 0, (337 - t * t * 16) | 0, 3, 2);
        c.fillRect((593 + t * 52) | 0, (355 + t * t * 16) | 0, 3, 2);
      }
      const pm = (x: number, y: number, r: number, s?: boolean) =>
        put(W, sprMound(r, s, rng), x, y, r + 1, r * 0.95 + 1, E_(x, y, r * 0.92, r * 0.42));
      pm(400, 215, 46, true);
      pm(575, 345, 26);
      pm(480, 125, 20);
      pm(612, 132, 16);
      pm(60, 330, 18);
      pm(300, 455, 14);
      put(W, sprYurt(['#e6dcc2', '#d9cdb0', '#b9a987'], '#a8322c', '#6e2a22'), 200, 312, 26, 40, E_(200, 304, 23, 9));
      const bn = sprBanner('#1f8f8a', '#d9b45a');
      put(W, bn, 168, 318, 2, 25, E_(168, 318, 2, 2));
      put(W, bn, 232, 300, 2, 25, E_(232, 300, 2, 2));
      put(W, sprStele(), 120, 232, 5, 19, E_(120, 231, 4, 3));
      [
        [108, 240],
        [134, 238],
        [114, 222],
      ].forEach((p) => put(W, sprPebble, p[0], p[1], 3, 4));
      put(W, sprPetro, 256, 150, 17, 20, E_(256, 147, 14, 4));
      const tr = sprTree('#1c3a37', '#2b5148', '#3a6a58');
      [
        [40, 200],
        [30, 120],
        [200, 118],
        [560, 95],
        [684, 330],
        [660, 444],
        [350, 404],
        [130, 462],
        [436, 446],
        [690, 170],
      ].forEach((p) => put(W, tr, p[0], p[1], 11, 27, E_(p[0], p[1] - 1, 3, 2)));
      const hs = sprHorse('#6b4630', '#2a1c14');
      [
        [300, 410],
        [222, 442],
        [520, 300],
      ].forEach((p) => put(W, hs, p[0], p[1], 11, 15, E_(p[0], p[1] - 1, 8, 3)));
    },
    spots: (E) => [
      { x: 250, y: 318, r: 24, label: 'Сөйлесу', mark: !E.done.meet, actionKey: 'sakaTomiris' },
      { x: 400, y: 262, r: 24, label: 'Сөйлесу', mark: !!E.done.meet && !E.done.alt, actionKey: 'sakaAltyn' },
      { x: 120, y: 232, r: 22, label: 'Оқу', mark: !!E.done.meet && !E.done.map, actionKey: 'sakaStele' },
      { x: 256, y: 160, r: 24, label: 'Құрастыру', mark: !!E.done.meet && !E.done.war, actionKey: 'sakaWar', my: 142 },
      { x: 575, y: 361, r: 26, label: 'Зерттеу', mark: !!E.done.meet && !E.done.murt, actionKey: 'sakaMurt', my: 330 },
    ],
  },
  {
    id: 'turk',
    name: 'Түрік қағанаты',
    place: 'Түркістан және Орхон',
    period: 'VI–VIII ғасырлар, орта ғасырлар',
    short: 'Руна жазулары мен ұлы дала мәдениеті.',
    w: 760,
    h: 500,
    spawn: [110, 455],
    portal: [690, 452],
    fx: ['rgba(255,214,150,A)', 'rgba(255,240,200,A)'],
    bg: '#3a2a2a',
    artName: 'Түрік жәдігерлерін',
    tasks: [
      { id: 'meet', t: 'Білге қағанмен сөйлес' },
      { id: 'runes', t: 'Күлтегін тасындағы руна жазуын оқы' },
      { id: 'balbal', t: 'Үш балбал тасты зертте' },
      { id: 'chrono', t: 'Түркістанда оқиғаларды хронологиямен ретте' },
    ],
    arts: [
      { id: 'crown', x: 110, y: 250, n: 'Білге қағанның алтын тәжі', x2: '2001 жылы Білге қаған кешенін қазу кезінде табылған алтын тәж. Оның ұшында қанатын жайған құс бейнесі бар.' },
      { id: 'cup', x: 470, y: 430, n: 'Тамғалы күміс тостаған', x2: 'Түрік ақсүйектері күміс ыдыстар ұстаған. Оларда рулық белгі — тамғалар кездеседі.' },
      { id: 'head', x: 705, y: 215, n: 'Күлтегін мүсінінің басы', x2: 'Ескерткіш кешенінен табылған мәрмәр мүсін. Ол түрік өнерінің шебер үлгісі саналады.' },
    ],
    npcs: [
      { k: 'bilge', x: 250, y: 350 },
      { k: 'yasawi', x: 390, y: 152 },
    ],
    intro: [
      'Енді Түрік қағанаты дәуіріне келдік. Ұлы далада тасқа қашалған сөз сақталған.',
      'Білге қағанды тап. Күлтегін тасындағы руна жазуын оқы, балбалдарды зертте, ал Түркістанда Ясауи шәкіртіне жолық.',
    ],
    block: (x, y) => y < 56 || x < 26 + 8 * Math.sin(y / 40) + 14,
    build(W, c, rng) {
      const w = W.w;
      const h = W.h;
      tiles(c, w, h, ['#6f6a3c', '#76703f', '#68653a'], 8, rng);
      specks(c, w, h, 1500, ['#8a8450', '#9b8a52', '#c9a35a', '#5b5a33', '#a3592f'], rng);
      const pc = ['#9a7a52', '#a6855a', '#8e6f4a'];
      [
        [
          [110, 455],
          [250, 400],
          [390, 300],
          [390, 165],
        ],
        [
          [390, 300],
          [560, 330],
          [690, 452],
        ],
        [
          [250, 400],
          [250, 362],
        ],
        [
          [250, 400],
          [150, 300],
          [110, 256],
        ],
        [
          [390, 300],
          [520, 360],
          [470, 430],
        ],
        [
          [560, 330],
          [700, 230],
        ],
      ].forEach((p) => path(c, p, pc, 11, rng));
      const g = c.createLinearGradient(0, 0, 0, 56);
      g.addColorStop(0, '#f2a65a');
      g.addColorStop(1, '#d9736a');
      c.fillStyle = g;
      c.fillRect(0, 0, w, 56);
      c.fillStyle = '#ffe2a0';
      c.beginPath();
      c.arc(560, 40, 14, 0, 7);
      c.fill();
      mountains(c, w, 56, 15, ['#c97a7a', '#b56a6a'], '#7a4a6a', '#5f3a58', rng);
      for (let y = 56; y < h; y++) {
        const x = (26 + 8 * Math.sin(y / 40)) | 0;
        c.fillStyle = '#8a7a52';
        c.fillRect(0, y, x + 12, 1);
        c.fillStyle = '#2f6f8a';
        c.fillRect(0, y, x + 8, 1);
        c.fillStyle = '#3f8aa5';
        c.fillRect(0, y, x + 2, 1);
        if (y % 9 === 0) {
          c.fillStyle = '#ffd9a0';
          c.fillRect(x - 6 + ((y * 3) % 5), y, 2, 1);
        }
      }
      put(W, sprMausoleum, 390, 128, 85, 120, { r: [305, 64, 475, 128] });
      const tA = sprTent('#a8322c', '#efe2c0');
      const tB = sprTent('#2f7fb8', '#efe2c0');
      put(W, tA, 240, 180, 20, 28, E_(240, 176, 17, 5));
      put(W, tB, 560, 180, 20, 28, E_(560, 176, 17, 5));
      put(W, sprCamel, 300, 212, 12, 19, E_(300, 210, 9, 3));
      put(W, sprCamel, 610, 215, 12, 19, E_(610, 213, 9, 3));
      put(W, sprYurt(['#b8433a', '#9a3a32', '#7a2a24'], '#e2c16a', '#3a1a14'), 180, 322, 26, 40, E_(180, 314, 23, 9));
      put(W, sprBanner('#a8322c', '#e2c16a'), 210, 330, 2, 25, E_(210, 330, 2, 2));
      put(W, sprKultegin(rng), 560, 300, 16, 56, E_(560, 298, 12, 5));
      [
        [612, 318],
        [640, 330],
        [668, 342],
      ].forEach((p) => put(W, sprBalbal, p[0], p[1], 5, 17, E_(p[0], p[1] - 1, 4, 2)));
      [
        [60, 180],
        [90, 120],
        [150, 380],
        [300, 470],
        [450, 240],
        [520, 470],
        [740, 300],
        [720, 120],
        [640, 420],
        [200, 230],
      ].forEach((p) => put(W, sprPoplar, p[0], p[1], 6, 33, E_(p[0], p[1] - 1, 2, 2)));
      const hs = sprHorse('#8a5a30', '#3a2414');
      [
        [340, 420],
        [600, 420],
      ].forEach((p) => put(W, hs, p[0], p[1], 11, 15, E_(p[0], p[1] - 1, 8, 3)));
    },
    spots: (E) => [
      { x: 250, y: 350, r: 24, label: 'Сөйлесу', mark: !E.done.meet, actionKey: 'turkBilge' },
      { x: 560, y: 310, r: 26, label: 'Оқу', mark: !!E.done.meet && !E.done.runes, actionKey: 'turkRunes', my: 258 },
      ...(
        [
          [612, 318, 'b1'],
          [640, 330, 'b2'],
          [668, 342, 'b3'],
        ] as Array<[number, number, string]>
      ).map(([x, y, id], i) => ({
        x,
        y,
        r: 15,
        label: 'Қарау',
        mark: !!E.done.meet && !E.done[id],
        actionKey: 'turkBalbal',
        balbalIndex: i,
        my: y - 8,
      })),
      { x: 390, y: 152, r: 24, label: 'Сөйлесу', mark: !!E.done.meet && !E.done.chrono, actionKey: 'turkYasawi' },
    ],
  },
  {
    id: 'khan',
    name: 'Қазақ хандығы',
    place: 'Хан ордасы және жоңғарларға қарсы майдан',
    period: 'XV–XVIII ғасырлар',
    short: 'Мемлекеттілік, заңдар және ел қорғау шайқастары.',
    w: 820,
    h: 520,
    spawn: [70, 470],
    portal: [770, 478],
    fx: ['rgba(255,255,255,A)', 'rgba(255,230,120,A)'],
    bg: '#3c6a3a',
    artName: 'Хандық жәдігерлерін',
    tasks: [
      { id: 'meet', t: 'Керей мен Жәнібек хандармен сөйлес' },
      { id: 'jargy', t: 'Тәуке ханның «Жеті жарғы» заңдарын талда' },
      { id: 'strategy', t: 'Әбілқайыр ханның стратегиялық миссияларын орында' },
      { id: 'battle', t: 'Қабанбай батырмен бірге шайқасқа куә бол' },
    ],
    arts: [
      { id: 'tu', x: 300, y: 430, n: 'Хан туының жез ұшы', x2: 'Ту — ел бірлігінің белгісі. Жорықта ту ұстаған батыр қолдың алдында жүрген.' },
      { id: 'helm', x: 730, y: 455, n: 'Батыр дулығасы', x2: 'Темір дулыға мен сауыт жоңғар соғыстарында батырлардың басты қорғаны болды.' },
      { id: 'dombyra', x: 110, y: 360, n: 'Ескі домбыра', x2: 'Тарихи күйлер оқиғаны дыбыспен сақтаған. «Ақсақ құлан», «Елім-ай» сияқты шығармалар халық жадын ұрпаққа жеткізді.' },
    ],
    npcs: [
      { k: 'kerey', x: 190, y: 268 },
      { k: 'janibek', x: 214, y: 268 },
      { k: 'tauke', x: 400, y: 228 },
      { k: 'tole', x: 348, y: 238 },
      { k: 'kazybek', x: 452, y: 238 },
      { k: 'aiteke', x: 476, y: 228 },
      { k: 'abylkhair', x: 610, y: 340 },
      { k: 'kabanbai', x: 745, y: 215 },
    ],
    intro: [
      'Қазақ хандығы дәуіріне келдік. Мұнда мемлекет құрылып, заң жазылып, ел қорғалды.',
      'Керей мен Жәнібек хандардан бастайық. Содан кейін Тәуке ханның ордасына бар, Әбілқайыр ханға көмектес және Қабанбай батырдың шайқасына куә бол.',
    ],
    block: (_x, y) => y < 60,
    build(W, c, rng) {
      const w = W.w;
      const h = W.h;
      tiles(c, w, h, ['#5d8a3f', '#64923f', '#56823b'], 8, rng);
      specks(c, w, h, 1700, ['#79a84d', '#79a84d', '#c94a3a', '#f2d24a', '#e8e8e8', '#4a7a35'], rng);
      for (let i = 0; i < 220; i++) {
        const x = 640 + rng() * 180;
        const y = 150 + rng() * 350;
        c.fillStyle = rng() < 0.5 ? '#7a6a3a' : '#6a5a32';
        c.fillRect(x | 0, y | 0, 6, 4);
      }
      const pc = ['#a08a5a', '#ac966a'];
      [
        [
          [70, 470],
          [200, 400],
          [400, 330],
          [400, 250],
        ],
        [
          [200, 400],
          [200, 290],
        ],
        [
          [400, 330],
          [600, 360],
          [770, 478],
        ],
        [
          [600, 360],
          [745, 230],
        ],
        [
          [200, 400],
          [110, 366],
        ],
        [
          [400, 330],
          [300, 430],
        ],
      ].forEach((p) => path(c, p, pc, 11, rng));
      const g = c.createLinearGradient(0, 0, 0, 60);
      g.addColorStop(0, '#6fb6e6');
      g.addColorStop(1, '#bfe0f0');
      c.fillStyle = g;
      c.fillRect(0, 0, w, 60);
      mountains(c, w, 60, 18, ['#ffffff', '#dfe8f0'], '#6a86a6', '#56708f', rng);
      put(W, sprYurt(['#f4efe2', '#e6dcc2', '#c9bc9a'], '#2f5f9e', '#2f5f9e'), 160, 242, 26, 40, E_(160, 234, 23, 9));
      put(W, sprYurt(['#f4efe2', '#e6dcc2', '#c9bc9a'], '#a8322c', '#6e2a22'), 400, 160, 26, 40, E_(400, 152, 23, 9));
      [
        [270, 160],
        [530, 160],
        [300, 320],
        [120, 170],
        [520, 250],
      ].forEach((p, i) =>
        put(W, sprYurt(['#ece4d0', '#ddd2b6', '#bdb08e'], i % 2 ? '#2f7a5e' : '#2f5f9e', '#5a3a22'), p[0], p[1], 26, 40, E_(p[0], p[1] - 8, 23, 9))
      );
      put(W, sprThrone, 400, 212, 42, 36, { r: [360, 196, 440, 212] });
      const bb = sprBanner('#2f8fc6', '#f3dc98');
      [
        [340, 196],
        [460, 196],
        [232, 272],
        [148, 272],
      ].forEach((p) => put(W, bb, p[0], p[1], 2, 25, E_(p[0], p[1], 2, 2)));
      [
        [600, 292],
        [662, 300],
        [575, 395],
        [700, 330],
      ].forEach((p) => put(W, sprWarTent, p[0], p[1], 18, 28, E_(p[0], p[1] - 3, 15, 5)));
      [
        [560, 320],
        [690, 410],
      ].forEach((p) => put(W, sprSpears, p[0], p[1], 10, 25, E_(p[0], p[1] - 1, 9, 2)));
      const jb = sprBanner('#5a1414', '#1a0a0a');
      [
        [792, 120],
        [806, 150],
        [780, 170],
      ].forEach((p) => put(W, jb, p[0], p[1], 2, 25));
      const tr = sprTree('#2f6a35', '#3f7f42', '#5a9a50');
      [
        [40, 250],
        [60, 140],
        [260, 470],
        [470, 470],
        [520, 90],
        [700, 100],
        [30, 380],
        [340, 90],
      ].forEach((p) => put(W, tr, p[0], p[1], 11, 27, E_(p[0], p[1] - 1, 3, 2)));
      const hs = sprHorse('#7a4a2a', '#2a1a10');
      const hw = sprHorse('#d9d2c2', '#8a8478');
      [
        [500, 440],
        [540, 470],
        [460, 410],
      ].forEach((p, i) => put(W, i ? hs : hw, p[0], p[1], 11, 15, E_(p[0], p[1] - 1, 8, 3)));
      W.dyn.push({ x: 640, y: 362, fire: 1 }, { x: 690, y: 440, fire: 1 }, { x: 790, y: 100, smoke: 1 }, { x: 770, y: 140, smoke: 1 });
      W.obs.push(E_(640, 361, 5, 3), E_(690, 439, 5, 3));
      W.lamps.push([640, 358], [690, 436]);
    },
    spots: (E) => [
      { x: 200, y: 268, r: 28, label: 'Сөйлесу', mark: !E.done.meet, actionKey: 'khanKerey', mx: 190 },
      { x: 400, y: 232, r: 28, label: 'Сөйлесу', mark: !!E.done.meet && !E.done.jargy, actionKey: 'khanTauke' },
      { x: 610, y: 340, r: 24, label: 'Сөйлесу', mark: !!E.done.meet && !E.done.strategy, actionKey: 'khanAbylkhair' },
      { x: 745, y: 215, r: 24, label: 'Сөйлесу', mark: !!E.done.meet && !E.done.battle, actionKey: 'khanKabanbai' },
    ],
  },
  {
    id: 'arch',
    name: 'Кеңестік дәуір',
    place: 'Мемлекеттік архив',
    period: 'XX ғасыр',
    short: 'Өткенді сақтау және архивтер құпиясы.',
    w: 720,
    h: 480,
    spawn: [360, 452],
    portal: [360, 82],
    fx: ['rgba(255,240,200,A)', 'rgba(180,220,255,A)'],
    bg: '#120d0a',
    dark: true,
    artName: 'Жоғалған құжаттарды',
    tasks: [
      { id: 'meet', t: 'Мұрағатшы Сәуле апаймен сөйлес' },
      { id: 'clue', t: 'Әлихан Бөкейханның естелігін тыңда' },
      { id: 'safe', t: 'Ескі сейфтің кодын тап' },
      { id: 'people', t: 'Алаш зиялыларын еңбектерімен сәйкестендір' },
      { id: 'chrono', t: 'Картотекадағы құжаттарды хронологиямен ретте' },
    ],
    arts: [
      { id: 'alashdoc', hidden: 1, n: 'Алаш Орда үндеуі (1917)', x2: 'II жалпықазақ съезінің шешімі: Алаш автономиясы жарияланды, Алаш Орда үкіметі құрылды.' },
      { id: 'gazet', x: 92, y: 268, n: '«Қазақ» газетінің нөмірі (1913)', x2: '1913–1918 жылдары Орынборда шыққан газет. Редакторы — Ахмет Байтұрсынұлы. Газет ұлттық сананы оятты.' },
      { id: 'dec86', x: 640, y: 268, n: 'Желтоқсан куәлігі (1986)', x2: '1986 жылғы желтоқсанда Алматыда жастар әділетсіздікке қарсы шықты. Бұл — тәуелсіздікке бастаған алғашқы қадамдардың бірі.' },
      { id: 'semei', x: 360, y: 175, n: 'Семей полигонын жабу туралы жарлық (1991)', x2: '40 жылдан астам уақыт ядролық сынақ жүрген полигон 1991 жылы 29 тамызда жабылды. Оған «Невада–Семей» қозғалысы ықпал етті.' },
    ],
    npcs: [
      { k: 'archivist', x: 300, y: 378 },
      { k: 'bokeikhan', x: 150, y: 160 },
      { k: 'baitursyn', x: 590, y: 160 },
    ],
    intro: [
      'Біз ХХ ғасырға, Мемлекеттік архивке келдік. Мұнда шаң басқан, жартылай қараңғы бөлмелер бар.',
      'Түнектің көлеңкелері құжаттарды өшіріп жатыр. Мұрағатшы Сәуле апайдан баста. Шамның жарығымен жүр, құжаттар жылтырап көрінеді.',
    ],
    block: (x, y) => x < 28 || x > 692 || y < 64 || y > 466,
    build(W, c, rng) {
      const w = W.w;
      const h = W.h;
      for (let y = 0; y < h; y += 10) {
        for (let x = -((y / 10) % 2) * 20; x < w; x += 40) {
          c.fillStyle = ['#4a3220', '#523824', '#45301e'][(rng() * 3) | 0];
          c.fillRect(x, y, 39, 9);
          c.fillStyle = '#2a1c12';
          c.fillRect(x, y + 9, 40, 1);
          c.fillRect(x + 39, y, 1, 10);
        }
      }
      specks(c, w, h, 500, ['#6b4a2e', '#3a2616'], rng);
      c.fillStyle = '#2a2420';
      c.fillRect(0, 0, w, 58);
      for (let y = 0; y < 58; y += 8) {
        for (let x = ((y / 8) % 2) * 10; x < w; x += 20) {
          c.fillStyle = '#3a332c';
          c.fillRect(x, y, 19, 7);
        }
      }
      [
        [100, 14],
        [240, 14],
        [480, 14],
        [620, 14],
      ].forEach(([x, y]) => {
        c.fillStyle = '#1a2a44';
        c.fillRect(x - 12, y, 24, 30);
        c.beginPath();
        c.ellipse(x, y, 12, 8, 0, Math.PI, 2 * Math.PI);
        c.fill();
        c.fillStyle = '#6a86b6';
        c.fillRect(x - 1, y - 6, 2, 36);
        c.fillRect(x - 12, y + 12, 24, 2);
      });
      c.fillStyle = '#1a120c';
      c.fillRect(0, 0, 24, h);
      c.fillRect(w - 24, 0, 24, h);
      c.fillRect(0, h - 10, w, 10);
      c.fillStyle = '#3a2616';
      c.fillRect(330, 30, 60, 30);
      c.fillStyle = '#120c08';
      c.beginPath();
      c.moveTo(336, 62);
      c.lineTo(336, 40);
      c.quadraticCurveTo(360, 22, 384, 40);
      c.lineTo(384, 62);
      c.fill();
      c.fillStyle = '#5a1a1a';
      c.fillRect(300, 412, 120, 40);
      c.fillStyle = '#7a2a2a';
      c.fillRect(304, 416, 112, 32);
      c.fillStyle = '#d9b45a';
      for (let i = 0; i < 7; i++) c.fillRect(312 + i * 15, 430, 6, 4);
      const rows: Array<[number, Array<[number, number]>]> = [
        [
          118,
          [
            [50, 180],
            [230, 320],
            [400, 490],
            [540, 670],
          ],
        ],
        [
          232,
          [
            [50, 180],
            [230, 320],
            [400, 490],
            [540, 670],
          ],
        ],
        [
          316,
          [
            [50, 190],
            [530, 670],
          ],
        ],
      ];
      rows.forEach(([by, segs]) => segs.forEach(([x1, x2]) => put(W, sprShelf(x2 - x1, rng), x1, by, 0, 40, { r: [x1, by - 22, x2, by] })));
      put(W, sprDesk, 300, 400, 23, 24, { r: [278, 386, 322, 400] });
      put(W, sprSafe, 660, 420, 10, 23, { r: [651, 404, 669, 420] });
      put(W, sprCabinet, 470, 412, 15, 23, { r: [456, 398, 484, 412] });
      put(W, sprGlobe, 560, 420, 8, 21, E_(560, 419, 5, 2));
      put(W, sprGlobe, 120, 420, 8, 21, E_(120, 419, 5, 2));
      W.lamps.push([300, 392, 64], [100, 40, 36], [620, 40, 36], [240, 40, 30], [480, 40, 30]);
      W.dyn.push({ x: 100, y: 60, shaft: 1 }, { x: 240, y: 60, shaft: 1 }, { x: 480, y: 60, shaft: 1 }, { x: 620, y: 60, shaft: 1 });
    },
    spots: (E) => [
      { x: 300, y: 384, r: 30, label: 'Сөйлесу', mark: !E.done.meet, actionKey: 'archKeeper' },
      { x: 150, y: 160, r: 26, label: 'Тыңдау', mark: !!E.done.meet && !E.done.clue, actionKey: 'archBokeikhan' },
      { x: 660, y: 420, r: 24, label: 'Ашу', mark: !!E.done.meet && !E.done.safe, actionKey: 'archSafe', my: 398 },
      { x: 590, y: 160, r: 26, label: 'Тыңдау', mark: !!E.done.meet && !E.done.people, actionKey: 'archBaitursyn' },
      { x: 470, y: 416, r: 24, label: 'Реттеу', mark: !!E.done.meet && !E.done.chrono, actionKey: 'archChrono', my: 392 },
    ],
  },
  {
    id: 'astana',
    name: 'Қазіргі Қазақстан',
    place: 'Астана, финал',
    period: '1991 жылдан бүгінге дейін',
    short: 'Тәуелсіздік және «Жарықты қайтару».',
    w: 840,
    h: 560,
    spawn: [420, 532],
    portal: null,
    fx: ['rgba(255,255,255,A)', 'rgba(150,230,255,A)'],
    bg: '#9fc6dc',
    artName: 'Тәуелсіздік жәдігерлерін',
    tasks: [
      { id: 'meet', t: 'Гид Аярумен сөйлес' },
      { id: 'symbols', t: 'Мемлекеттік рәміздерді тану' },
      { id: 'modern', t: 'Тәуелсіздік аллеясындағы оқиғаларды ретте' },
      { id: 'boss', t: 'Түнекпен шешуші кездесу (Final Boss Test)', late: 1 },
      { id: 'upload', t: 'Жәдігерлерді Бұлттық мұрағатқа жүкте', late: 1 },
    ],
    arts: [
      { id: 'tenge', x: 130, y: 450, n: 'Алғашқы теңге (1993)', x2: '1993 жылы 15 қарашада ұлттық валюта — теңге айналымға енді. Бұл экономикалық тәуелсіздіктің белгісі.' },
      { id: 'konst', x: 720, y: 450, n: 'Ата Заң (1995)', x2: '1995 жылы 30 тамызда референдумда қабылданған Конституция — мемлекеттің негізгі заңы.' },
      { id: 'expo', x: 740, y: 150, n: '«Нұр Әлем» шарының бөлшегі', x2: 'EXPO-2017 көрмесі Астанада «Болашақ энергиясы» тақырыбымен өтті. «Нұр Әлем» — әлемдегі ең үлкен шар тәрізді ғимараттардың бірі.' },
    ],
    npcs: [
      { k: 'ayaru', x: 452, y: 492 },
      {
        k: 'kolben',
        x: 420,
        y: 330,
        when: (E) => !!E.done.meet && !!E.done.symbols && !!E.done.modern && ERAS[4].arts.every((a) => E.got[a.id]) && !E.done.boss,
      },
    ],
    intro: [
      'Соңғы дәуір — қазіргі Қазақстан, Астана. Мұнда барлық дәуірдің жарығы тоғысады.',
      'Гид Аярумен танысып, рәміздер мен аллеяны зертте. Түнек осында бір жерде. Барлық жәдігер жиналғанда ол өзі шығады.',
    ],
    block: (_x, y) => y < 100,
    build(W, c, rng) {
      const w = W.w;
      const h = W.h;
      for (let y = 96; y < h; y += 12) {
        for (let x = 0; x < w; x += 12) {
          c.fillStyle = ((x + y) / 12) % 2 ? '#d9d4c7' : '#cfc9bb';
          c.fillRect(x, y, 12, 12);
        }
      }
      const beds: Array<[number, number, number, number]> = [
        [0, 110, 330, 90],
        [510, 110, 330, 90],
        [0, 380, 330, 120],
        [510, 380, 330, 120],
      ];
      beds.forEach(([x, y, ww, hh]) => {
        c.fillStyle = '#5c9e4f';
        c.fillRect(x + 12, y, ww - 24, hh);
      });
      beds.forEach(([x, y, ww, hh]) => {
        for (let k = 0; k < (ww * hh) / 40; k++) {
          const px = x + 12 + rng() * (ww - 24);
          const py = y + rng() * hh;
          c.fillStyle = ['#6fb35f', '#4f8a46', '#e8d24a', '#d84a5a', '#6fb35f'][(rng() * 5) | 0];
          c.fillRect(px | 0, py | 0, 1, 2);
        }
      });
      c.fillStyle = '#bfb8a6';
      c.fillRect(392, 96, 56, h);
      c.fillStyle = '#e9e4d6';
      for (let y = 100; y < h; y += 18) c.fillRect(418, y, 4, 8);
      c.drawImage(sprBuildRow(w, rng), 0, 0);
      put(W, sprBaiterek, 420, 212, 26, 176, E_(420, 206, 16, 7));
      W.dyn.push({ x: 290, y: 330, fountain: 1 }, { x: 550, y: 330, fountain: 1 });
      W.obs.push(E_(290, 328, 24, 9), E_(550, 328, 24, 9));
      [
        [340, 212],
        [500, 212],
      ].forEach((p) => put(W, sprFlag, p[0], p[1], 3, 51, E_(p[0] + 3, p[1] - 1, 2, 2)));
      put(W, sprStand('#2f7fb8'), 200, 262, 18, 28, E_(200, 259, 15, 4));
      put(W, sprStand('#1f8f8a'), 640, 262, 18, 28, E_(640, 259, 15, 4));
      put(W, sprMonument, 250, 470, 9, 45, E_(250, 468, 6, 3));
      const tr = sprTree('#2f6a35', '#3f8f45', '#6ab35a');
      [
        [370, 410],
        [370, 460],
        [370, 510],
        [470, 410],
        [470, 460],
        [470, 510],
        [60, 130],
        [150, 180],
        [700, 130],
        [780, 180],
        [80, 480],
        [780, 500],
      ].forEach((p) => put(W, tr, p[0], p[1], 11, 27, E_(p[0], p[1] - 1, 3, 2)));
      [
        [340, 380],
        [500, 380],
      ].forEach((p) => put(W, sprBench, p[0], p[1], 10, 9, E_(p[0], p[1] - 2, 9, 2)));
      [
        [392, 300],
        [448, 300],
        [392, 440],
        [448, 440],
      ].forEach((p) => put(W, sprLamp, p[0], p[1], 4, 27, E_(p[0], p[1] - 1, 2, 2)));
    },
    spots: (E) => {
      const L: ReturnType<EraSpec['spots']> = [
        { x: 452, y: 492, r: 26, label: 'Сөйлесу', mark: !E.done.meet, actionKey: 'astAyaru' },
        { x: 200, y: 270, r: 26, label: 'Қарау', mark: !!E.done.meet && !E.done.symbols, actionKey: 'astSymbols', my: 236 },
        { x: 640, y: 270, r: 26, label: 'Реттеу', mark: !!E.done.meet && !E.done.modern, actionKey: 'astModern', my: 236 },
      ];
      const kolben = ERAS[4].npcs[1];
      if (!kolben.when || kolben.when(E)) {
        L.push({ x: 420, y: 330, r: 28, label: 'Шайқас', mark: true, actionKey: 'astBoss' });
      }
      L.push({
        x: 420,
        y: 222,
        r: 30,
        label: E.done.boss ? 'Жүктеу' : 'Қарау',
        mark: !!E.done.boss && !E.done.upload,
        actionKey: 'astUpload',
      });
      return L;
    },
  },
];
