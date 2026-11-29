import { ERAS, allArtsInEra } from './eras';
import type { EraProgress, LandmarkItem, QuestItem, QuestStatus, SaveState } from './types';

interface TaskMeta {
  desc: string;
  lockReason?: string;
  coords: (E: EraProgress) => [number, number];
}

const TASK_META: Record<string, Record<string, TaskMeta>> = {
  saka: {
    meet: {
      desc: 'Массагеттер патшайымы Тұмар (Томирис) ханыммен сөйлесіп, Сақ дәуіріндегі миссияларды ашыңыз.',
      coords: () => [250, 318],
    },
    map: {
      desc: 'Ежелгі тас жазбаға барып, парсы деректеріндегі сақ тайпаларының (Тиграхауда, Хаомаварга, Парадарайа) мекенін картада белгілеңіз.',
      lockReason: 'Алдымен Тұмар ханыммен сөйлесіңіз.',
      coords: () => [120, 232],
    },
    alt: {
      desc: 'Есік қорғанынан табылған Алтын адаммен сөйлесіп, бас киіміндегі «Үш әлем» символын талдаңыз.',
      lockReason: 'Алдымен Тұмар ханыммен сөйлесіңіз.',
      coords: () => [400, 262],
    },
    war: {
      desc: 'Солтүстіктегі таңбалы жартасқа барып, Кир мен Тұмар шайқасының бөлшектенген суретін құрастырыңыз.',
      lockReason: 'Алдымен Тұмар ханыммен сөйлесіңіз.',
      coords: () => [256, 160],
    },
    murt: {
      desc: 'Шығыстағы мұртты қорғанның тас жалдарын дұрыс бағытқа бұрып, орналасу жүйесін шешіңіз.',
      lockReason: 'Алдымен Тұмар ханыммен сөйлесіңіз.',
      coords: () => [575, 361],
    },
  },
  turk: {
    meet: {
      desc: 'Ұлы Түрік қағанатының билеушісі Білге қағанмен кездесіп, тарихи сұраққа жауап беріңіз.',
      coords: () => [250, 350],
    },
    runes: {
      desc: 'Күлтегін ескерткішіне барып, тасқа қашалған Орхон руна жазуларын («Түрк» және «Тәңірі») оқыңыз.',
      lockReason: 'Алдымен Білге қағанмен сөйлесіңіз.',
      coords: () => [560, 310],
    },
    balbal: {
      desc: 'Ескерткіш жанындағы қатар тізілген үш балбал тастың әрқайсысын зерттеп шығыңыз.',
      lockReason: 'Алдымен Білге қағанмен сөйлесіңіз.',
      coords: (E) => {
        if (!E.done.b1) return [612, 318];
        if (!E.done.b2) return [640, 330];
        return [668, 342];
      },
    },
    chrono: {
      desc: 'Түркістандағы Ясауи кесенесінің алдында шәкіртпен кездесіп, түрік дәуірі оқиғаларын хронологиямен реттеңіз.',
      lockReason: 'Алдымен Білге қағанмен сөйлесіңіз.',
      coords: () => [390, 152],
    },
  },
  khan: {
    meet: {
      desc: 'Қазақ хандығының негізін қалаушы Керей мен Жәнібек хандармен сөйлесіңіз.',
      coords: () => [200, 268],
    },
    jargy: {
      desc: 'Хан ордасындағы Тәуке хан және Үш бимен бірге «Жеті жарғы» заңдарын талдап, дауларды шешіңіз.',
      lockReason: 'Алдымен Керей мен Жәнібек хандармен сөйлесіңіз.',
      coords: () => [400, 232],
    },
    strategy: {
      desc: 'Әскери қосынға барып, Әбілқайыр ханмен бірге Ордабасы, Бұланты және Аңырақай стратегиясын таңдаңыз.',
      lockReason: 'Алдымен Керей мен Жәнібек хандармен сөйлесіңіз.',
      coords: () => [610, 340],
    },
    battle: {
      desc: 'Қаракерей Қабанбай батырға барып, жоңғар шапқыншылығы кезеңінің оқиғаларын ретке келтіріңіз.',
      lockReason: 'Алдымен Керей мен Жәнібек хандармен сөйлесіңіз.',
      coords: () => [745, 215],
    },
  },
  arch: {
    meet: {
      desc: 'Мемлекеттік архивтің мұрағатшысы Сәуле апаймен сөйлесіп, жоғалған құжаттар туралы мәлімет алыңыз.',
      coords: () => [300, 384],
    },
    clue: {
      desc: 'Алаш Орда көсемі Әлихан Бөкейханның естелігін тыңдап, сейф кодының сырын анықтаңыз.',
      lockReason: 'Алдымен Сәуле апаймен сөйлесіңіз.',
      coords: () => [150, 160],
    },
    safe: {
      desc: 'Бұрыштағы ескі темір сейфтің төрт таңбалы тарихи кодын теріп ашыңыз.',
      lockReason: 'Алдымен Сәуле апаймен сөйлесіңіз.',
      coords: () => [660, 420],
    },
    people: {
      desc: 'Ахмет Байтұрсынұлымен сөйлесіп, Алаш зиялыларын олардың тарихи еңбектерімен сәйкестендіріңіз.',
      lockReason: 'Алдымен Сәуле апаймен сөйлесіңіз.',
      coords: () => [590, 160],
    },
    chrono: {
      desc: 'Орталық картотекадағы шашылған XX ғасыр құжаттарын уақыт ретімен қалпына келтіріңіз.',
      lockReason: 'Алдымен Сәуле апаймен сөйлесіңіз.',
      coords: () => [470, 416],
    },
  },
  astana: {
    meet: {
      desc: 'Астанадағы гид Аярумен сөйлесіп, тәуелсіздік кезеңінің тапсырмаларын ашыңыз.',
      coords: () => [452, 492],
    },
    symbols: {
      desc: 'Мемлекеттік рәміздер стендіне барып, Ту, Елтаңба, Әнұран және Теңге сипаттамаларын сәйкестендіріңіз.',
      lockReason: 'Алдымен гид Аярумен сөйлесіңіз.',
      coords: () => [200, 270],
    },
    modern: {
      desc: 'Тәуелсіздік аллеясындағы тақтаға барып, 1991 жылдан бергі негізгі оқиғаларды реттеңіз.',
      lockReason: 'Алдымен гид Аярумен сөйлесіңіз.',
      coords: () => [640, 270],
    },
    boss: {
      desc: 'Барлық тапсырма мен жәдігер жиналған соң, алаң ортасында Түнекпен шешуші финалдық сынақтан өтіңіз.',
      lockReason: 'Алдымен рәміздерді, аллеяны және барлық 3 жәдігерді аяқтаңыз.',
      coords: () => [420, 330],
    },
    upload: {
      desc: 'Түнекті жеңген соң, Бәйтеректің ұшына барып, 5 дәуірдің жәдігерлерін Бұлттық мұрағатқа жүктеңіз.',
      lockReason: 'Алдымен Түнекпен шешуші кездесуді жеңіңіз.',
      coords: () => [420, 222],
    },
  },
};

export const LANDMARKS: LandmarkItem[] = [
  // Era 0: Saka
  {
    id: 'lm_yurt',
    eraIdx: 0,
    kind: 'landmark',
    title: 'Тұмар ханымның ордасы',
    desc: 'Массагет билеушісі Тұмар патшайымның Есік даласындағы киіз ордасы.',
    x: 200,
    y: 312,
  },
  {
    id: 'lm_esik',
    eraIdx: 0,
    kind: 'landmark',
    title: 'Есік қорғаны',
    desc: '1969–1970 жылдары археолог Кемел Ақышев зерттеген әйгілі Алтын адам жерленген патша обасы.',
    x: 400,
    y: 215,
  },
  {
    id: 'lm_stele',
    eraIdx: 0,
    kind: 'landmark',
    title: 'Ежелгі тас жазба',
    desc: 'Сақ тайпаларының қоныстану аймақтары баяндалған көне тас стела.',
    x: 120,
    y: 232,
  },
  {
    id: 'lm_petro',
    eraIdx: 0,
    kind: 'landmark',
    title: 'Таңбалы жартас',
    desc: 'Сақ жауынгерлерінің ерлігі бейнеленген петроглифтер орны.',
    x: 256,
    y: 150,
  },
  {
    id: 'lm_murt',
    eraIdx: 0,
    kind: 'landmark',
    title: 'Мұртты қорған',
    desc: 'Тастан қаланған екі доға тәрізді жалы бар ежелгі ғұрыптық оба.',
    x: 575,
    y: 345,
  },
  {
    id: 'lm_portal_0',
    eraIdx: 0,
    kind: 'portal',
    title: 'Сақ дәуірінің уақыт порталы',
    desc: 'Түрік қағанаты дәуіріне өтуге арналған уақыт қақпасы.',
    x: 645,
    y: 236,
  },

  // Era 1: Turkic
  {
    id: 'lm_qagan_yurt',
    eraIdx: 1,
    kind: 'landmark',
    title: 'Білге қаған ордасы',
    desc: 'Екінші Шығыс Түрік қағанатының әскери-саяси ордасы.',
    x: 180,
    y: 322,
  },
  {
    id: 'lm_mausoleum',
    eraIdx: 1,
    kind: 'landmark',
    title: 'Қожа Ахмет Ясауи кесенесі',
    desc: 'Түркістандағы Ұлы даланың рухани орталығы саналатын сәулет ескерткіші.',
    x: 390,
    y: 128,
  },
  {
    id: 'lm_kultegin',
    eraIdx: 1,
    kind: 'landmark',
    title: 'Күлтегін ескерткіші',
    desc: 'Орхон өзені бойынан табылған көне түрік руникалық жазуы бар ескерткіш.',
    x: 560,
    y: 300,
  },
  {
    id: 'lm_balbal_row',
    eraIdx: 1,
    kind: 'landmark',
    title: 'Балбал тастар тізбегі',
    desc: 'Шығысқа қарап тізілген көне түрік тас мүсіндері.',
    x: 640,
    y: 330,
  },
  {
    id: 'lm_portal_1',
    eraIdx: 1,
    kind: 'portal',
    title: 'Түрік дәуірінің уақыт порталы',
    desc: 'Қазақ хандығы дәуіріне өтуге арналған уақыт қақпасы.',
    x: 690,
    y: 452,
  },

  // Era 2: Kazakh Khanate
  {
    id: 'lm_kerey_auyl',
    eraIdx: 2,
    kind: 'landmark',
    title: 'Қозыбасы ордасы',
    desc: '1465 жылы Керей мен Жәнібек хандар ту тіккен алғашқы қоныс.',
    x: 160,
    y: 242,
  },
  {
    id: 'lm_khan_throne',
    eraIdx: 2,
    kind: 'landmark',
    title: 'Тәуке ханның Алтын тағы',
    desc: 'Төле би, Қазыбек би және Әйтеке бимен бірге «Жеті жарғы» қабылданған орда.',
    x: 400,
    y: 212,
  },
  {
    id: 'lm_ordabasy',
    eraIdx: 2,
    kind: 'landmark',
    title: 'Әбілқайыр хан қосыны',
    desc: 'Үш жүздің біріккен қолы бас қосқан стратегиялық штаб.',
    x: 610,
    y: 340,
  },
  {
    id: 'lm_anyrakai',
    eraIdx: 2,
    kind: 'landmark',
    title: 'Аңырақай майданы',
    desc: 'Қабанбай, Бөгенбай батырлар бастаған жоңғарларға қарсы шешуші шайқас бағыты.',
    x: 745,
    y: 215,
  },
  {
    id: 'lm_portal_2',
    eraIdx: 2,
    kind: 'portal',
    title: 'Хандық дәуірінің уақыт порталы',
    desc: 'XX ғасыр — Мемлекеттік архивке өту қақпасы.',
    x: 770,
    y: 478,
  },

  // Era 3: Archive
  {
    id: 'lm_desk',
    eraIdx: 3,
    kind: 'landmark',
    title: 'Мұрағатшы үстелі',
    desc: 'Сәуле апай қызмет ететін архив бөлімінің кіреберіс үстелі.',
    x: 300,
    y: 400,
  },
  {
    id: 'lm_cabinet',
    eraIdx: 3,
    kind: 'landmark',
    title: 'XX ғасыр картотекасы',
    desc: '1917–1991 жылдар аралығындағы тарихи оқиғалар картотекасы.',
    x: 470,
    y: 412,
  },
  {
    id: 'lm_safe',
    eraIdx: 3,
    kind: 'landmark',
    title: 'Алаш сейфі',
    desc: '1917 жылғы Алаш Орда үндеуі сақталған құпия кодты сейф.',
    x: 660,
    y: 420,
  },
  {
    id: 'lm_portal_3',
    eraIdx: 3,
    kind: 'portal',
    title: 'Архив порталы',
    desc: 'Тәуелсіз Қазақстан — Астанаға өту қақпасы.',
    x: 360,
    y: 82,
  },

  // Era 4: Astana
  {
    id: 'lm_monument',
    eraIdx: 4,
    kind: 'landmark',
    title: 'Тәуелсіздік монументі',
    desc: 'Егемен елдіктің символына айналған еңселі ескерткіш.',
    x: 250,
    y: 470,
  },
  {
    id: 'lm_symbols_stand',
    eraIdx: 4,
    kind: 'landmark',
    title: 'Мемлекеттік рәміздер стенді',
    desc: 'Қазақстан Республикасының Туы, Елтаңбасы, Әнұраны және Теңгесі таныстырылған стенд.',
    x: 200,
    y: 262,
  },
  {
    id: 'lm_alley',
    eraIdx: 4,
    kind: 'landmark',
    title: 'Тәуелсіздік аллеясы',
    desc: '1991 жылдан бүгінге дейінгі тарихи белестер тақтасы.',
    x: 640,
    y: 262,
  },
  {
    id: 'lm_baiterek',
    eraIdx: 4,
    kind: 'landmark',
    title: 'Астана Бәйтерегі',
    desc: '97 метр биіктіктегі алтын шар — Бұлттық мұрағатқа жәдігерлерді жүктейтін соңғы меже.',
    x: 420,
    y: 212,
  },
];

export function getEraProgress(S: SaveState, eraIdx: number): EraProgress {
  const id = ERAS[eraIdx].id;
  return S.ev[id] || { done: {}, got: {}, score: null, intro: false };
}

export function getEraQuests(S: SaveState, eraIdx: number): QuestItem[] {
  const era = ERAS[eraIdx];
  const E = getEraProgress(S, eraIdx);
  const metaMap = TASK_META[era.id] || {};
  const metFirst = !!E.done.meet;
  const nonLateDone = era.tasks.filter((t) => !t.late).every((t) => !!E.done[t.id]);
  const artsReady = allArtsInEra(era, E);

  const items: QuestItem[] = [];

  for (const t of era.tasks) {
    const m = metaMap[t.id];
    const [x, y] = m ? m.coords(E) : era.spawn;
    const isDone = !!E.done[t.id];

    let available = true;
    if (t.id !== 'meet' && !metFirst) {
      available = false;
    } else if (era.id === 'astana' && t.id === 'boss') {
      available = metFirst && !!E.done.symbols && !!E.done.modern && artsReady;
    } else if (era.id === 'astana' && t.id === 'upload') {
      available = !!E.done.boss;
    }

    const status: QuestStatus = isDone ? 'done' : available ? 'pending' : 'locked';
    items.push({
      id: t.id,
      eraIdx,
      kind: 'main',
      title: t.t,
      desc: m ? m.desc : t.t,
      x,
      y,
      status,
      lockReason: status === 'locked' ? m?.lockReason : undefined,
    });
  }

  // Sub-tasks: Artifacts to collect
  for (const a of era.arts) {
    const got = !!E.got[a.id];
    const coords: [number, number] =
      a.x != null && a.y != null ? [a.x, a.y] : era.id === 'arch' && a.id === 'alashdoc' ? [660, 420] : era.spawn;
    const status: QuestStatus = got ? 'done' : metFirst ? 'pending' : 'locked';
    items.push({
      id: `art_${a.id}`,
      eraIdx,
      kind: 'sub',
      title: `Жәдігер: ${a.n}`,
      desc:
        a.hidden && era.id === 'arch'
          ? 'Ескі темір сейфтің ішінде сақтаулы құжат. Сейф кодын тапқан кезде алынады.'
          : a.x2,
      x: coords[0],
      y: coords[1],
      status,
      lockReason: status === 'locked' ? metaMap[era.tasks[0].id]?.desc || 'Алдымен дәуірдің басты кейіпкерімен сөйлесіңіз.' : undefined,
    });
  }

  // Era portal gate (for eras 0..3)
  if (era.portal) {
    const portalPassed = E.score != null && E.score >= 70;
    const portalReady = nonLateDone && artsReady;
    const status: QuestStatus = portalPassed ? 'done' : portalReady ? 'pending' : 'locked';
    items.push({
      id: 'portal',
      eraIdx,
      kind: 'portal',
      title: `${era.name} порталы (Сынақ ≥ 70%)`,
      desc: portalPassed
        ? 'Дәуір сынағынан сәтті өттіңіз. Портал арқылы келесі дәуірге өтуге болады.'
        : 'Барлық негізгі тапсырмалар мен жәдігерлерді жинаған соң, уақыт порталындағы білім сынағынан өтіңіз.',
      x: era.portal[0],
      y: era.portal[1],
      status,
      lockReason: status === 'locked' ? 'Алдымен осы дәуірдегі барлық тапсырмалар мен жәдігерлерді аяқтаңыз.' : undefined,
    });
  }

  // Resolve active quest (must be an available 'pending' item)
  const savedId = S.activeQuest?.[era.id];
  let active = items.find((q) => q.id === savedId && q.status === 'pending');
  if (!active) {
    // Prefer main pending task first, then sub-task, then portal
    active =
      items.find((q) => q.kind === 'main' && q.status === 'pending') ||
      items.find((q) => q.kind === 'sub' && q.status === 'pending') ||
      items.find((q) => q.kind === 'portal' && q.status === 'pending');
  }
  if (active) {
    active.status = 'active';
  }

  return items;
}

export function resolveActiveQuest(S: SaveState, eraIdx = S.era): QuestItem | null {
  const list = getEraQuests(S, eraIdx);
  const active = list.find((q) => q.status === 'active') || null;
  const eraId = ERAS[eraIdx].id;
  if (!S.activeQuest) S.activeQuest = {};
  if (active) {
    S.activeQuest[eraId] = active.id;
  } else {
    delete S.activeQuest[eraId];
  }
  return active;
}

export function setActiveQuest(S: SaveState, eraIdx: number, questId: string): QuestItem | null {
  const list = getEraQuests(S, eraIdx);
  const target = list.find((q) => q.id === questId);
  if (!target || target.status === 'locked' || target.status === 'done') {
    return null;
  }
  if (!S.activeQuest) S.activeQuest = {};
  S.activeQuest[ERAS[eraIdx].id] = questId;
  return resolveActiveQuest(S, eraIdx);
}

export const STATUS_LABEL: Record<QuestStatus, { icon: string; text: string }> = {
  locked: { icon: '🔒', text: 'Қолжетімді емес' },
  pending: { icon: '📍', text: 'Орындалмаған' },
  active: { icon: '🔄', text: 'Орындалуда' },
  done: { icon: '✅', text: 'Орындалды' },
};
