import type { Facing, Obstacle, PersonSpec, WorldData } from './types';

export const mk = (w: number, h: number, f: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) f(ctx);
  return c;
};

export const P: Record<string, PersonSpec> = {
  qaisar: { name: 'Қайсар', skin: '#e0b58c', hair: '#1c1a22', coat: '#1f8f8a', belt: '#d9b45a', boots: '#2a2230' },
  qazyna: { name: 'Қазына', skin: '#e6bd97', hair: '#231a1a', coat: '#7a4fa0', belt: '#d9b45a', boots: '#2a2230', pony: 1 },
  farabi: { name: 'Әл-Фараби', skin: '#d9b08a', hair: '#e8e8e8', coat: '#1e6f63', belt: '#d9b45a', boots: '#2a2230', hat: 'turban', beard: '#eeeeee', long: 1 },
  kolben: { name: 'Түнек', skin: '#1a0d14', hair: '#3a0f18', coat: '#5a1420', belt: '#8a2a2a', boots: '#1a0d14', hat: 'hood', long: 1, ghost: 1 },
  shadow: { name: 'Түнектің көлеңкесі', skin: '#1a0d14', hair: '#24102a', coat: '#2e1236', belt: '#5a2a5a', boots: '#1a0d14', hat: 'hood', long: 1, ghost: 1 },
  tomiris: { name: 'Тұмар ханым (Томирис)', skin: '#dcae86', hair: '#1a1216', coat: '#a8322c', belt: '#e2c16a', boots: '#3a1a18', hat: 'crown', long: 1, pony: 1 },
  altyn: { name: 'Алтын адам', skin: '#d8a97e', hair: '#1a1216', coat: '#e0b84a', belt: '#a8322c', boots: '#b8902e', hat: 'kulah' },
  bilge: { name: 'Білге қаған', skin: '#d9ab84', hair: '#1a1216', coat: '#8a2b2b', belt: '#e2c16a', boots: '#3a2018', hat: 'crown', beard: '#1a1216', long: 1 },
  yasawi: { name: 'Ясауи шәкірті', skin: '#d6a983', hair: '#2a1e18', coat: '#3b5a7a', belt: '#c9b27a', boots: '#2a2230', hat: 'turban', beard: '#3a2a20', long: 1 },
  kerey: { name: 'Керей хан', skin: '#dcae86', hair: '#1a1216', coat: '#2f5f9e', belt: '#e2c16a', boots: '#3a2018', hat: 'borik', beard: '#2a1e18' },
  janibek: { name: 'Жәнібек хан', skin: '#d9ab84', hair: '#1a1216', coat: '#2f7a5e', belt: '#e2c16a', boots: '#3a2018', hat: 'borik', beard: '#2a1e18' },
  tauke: { name: 'Тәуке хан', skin: '#d9ab84', hair: '#1a1216', coat: '#6a2f8f', belt: '#e2c16a', boots: '#3a2018', hat: 'borik', beard: '#cfcfcf', long: 1 },
  tole: { name: 'Төле би', skin: '#d4a47e', hair: '#ddd', coat: '#5a4a3a', belt: '#a08440', boots: '#2a2230', hat: 'borik', beard: '#e0e0e0', long: 1 },
  kazybek: { name: 'Қазыбек би', skin: '#d4a47e', hair: '#1a1216', coat: '#3d5a6e', belt: '#a08440', boots: '#2a2230', hat: 'borik', beard: '#2a1e18', long: 1 },
  aiteke: { name: 'Әйтеке би', skin: '#d4a47e', hair: '#1a1216', coat: '#6e4a3a', belt: '#a08440', boots: '#2a2230', hat: 'borik', beard: '#2a1e18', long: 1 },
  abylkhair: { name: 'Әбілқайыр хан', skin: '#d9ab84', hair: '#1a1216', coat: '#7a4a1f', belt: '#e2c16a', boots: '#3a2018', hat: 'helmet', beard: '#1a1216', armor: 1 },
  kabanbai: { name: 'Қабанбай батыр', skin: '#cfa07a', hair: '#1a1216', coat: '#5e6670', belt: '#a8322c', boots: '#2a2230', hat: 'helmet', beard: '#1a1216', armor: 1 },
  archivist: { name: 'Сәуле апай, мұрағатшы', skin: '#e0b58c', hair: '#a9a9b0', coat: '#4a4f63', belt: '#7a7f93', boots: '#2a2230', hat: 'bun', glasses: 1, long: 1 },
  bokeikhan: { name: 'Әлихан Бөкейхан', skin: '#dcb592', hair: '#1a1a1a', coat: '#2a2a33', belt: '#2a2a33', boots: '#111', mustache: 1, ghost: 1 },
  baitursyn: { name: 'Ахмет Байтұрсынұлы', skin: '#dcb592', hair: '#1a1a1a', coat: '#33303a', belt: '#33303a', boots: '#111', mustache: 1, glasses: 1, ghost: 1 },
  ayaru: { name: 'Аяру, гид', skin: '#e6bd97', hair: '#2a1a14', coat: '#2fa3b8', belt: '#f3dc98', boots: '#2a2230', pony: 1 },
};

export function person(c: CanvasRenderingContext2D, x: number, y: number, p: PersonSpec, step: number, face: Facing, noShadow?: boolean) {
  const x0 = Math.round(x) - 5;
  const y0 = Math.round(y) - 16;
  const R = (a: number, b: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x0 + a, y0 + b, w, h);
  };
  if (!noShadow) {
    c.fillStyle = 'rgba(0,0,0,.3)';
    c.fillRect(x0 + 1, y0 + 15, 8, 2);
  }
  if (p.long) {
    R(1, 12, 8, 3, p.coat);
    R(2, 15, 2, 1, p.boots);
    R(6, 15, 2, 1, p.boots);
  } else {
    R(2, 12, 2, step === 1 ? 3 : 4, p.boots);
    R(6, 12, 2, step === 2 ? 3 : 4, p.boots);
  }
  R(1, 6, 8, 6, p.coat);
  if (p.armor) {
    R(2, 7, 6, 3, '#9aa3ae');
    R(3, 8, 4, 1, '#c3cad3');
  }
  R(1, 10, 8, 1, p.belt);
  R(0, 7, 1, 4, p.coat);
  R(9, 7, 1, 4, p.coat);
  R(0, 11, 1, 1, p.skin);
  R(9, 11, 1, 1, p.skin);
  R(2, 1, 6, 5, p.skin);
  R(2, 0, 6, 2, p.hair);
  if (face === 'up') {
    R(2, 0, 6, 4, p.hair);
  } else if (face === 'left') {
    R(6, 1, 2, 3, p.hair);
    R(3, 3, 1, 1, '#16161c');
  } else if (face === 'right') {
    R(2, 1, 2, 3, p.hair);
    R(6, 3, 1, 1, '#16161c');
  } else {
    R(2, 1, 1, 2, p.hair);
    R(7, 1, 1, 2, p.hair);
    R(3, 3, 1, 1, '#16161c');
    R(6, 3, 1, 1, '#16161c');
  }
  if (face !== 'up') {
    if (p.glasses) {
      R(2, 3, 1, 1, '#cfd8e3');
      R(4, 3, 2, 1, '#cfd8e3');
      R(7, 3, 1, 1, '#cfd8e3');
    }
    if (p.mustache) R(3, 4, 4, 1, p.hair);
    if (p.beard) R(3, 5, 4, 2, p.beard);
  }
  if (p.pony) R(face === 'right' ? 0 : 8, 2, 2, 5, p.hair);
  if (p.hat === 'crown') {
    R(2, -1, 6, 2, '#e2c16a');
    R(4, -3, 2, 2, '#e2c16a');
    R(2, -2, 1, 1, '#e2c16a');
    R(7, -2, 1, 1, '#e2c16a');
    R(4, -1, 2, 1, '#a8322c');
  }
  if (p.hat === 'kulah') {
    R(2, -1, 6, 2, '#a8322c');
    R(3, -4, 4, 3, '#a8322c');
    R(4, -7, 2, 3, '#a8322c');
    R(2, -1, 6, 1, '#f3dc98');
    R(4, -3, 1, 1, '#f3dc98');
    R(5, -6, 1, 1, '#f3dc98');
    R(3, 7, 1, 1, '#f3dc98');
    R(6, 8, 1, 1, '#f3dc98');
    R(4, 9, 1, 1, '#f3dc98');
  }
  if (p.hat === 'turban') {
    R(1, -2, 8, 4, '#f1efe6');
    R(2, -3, 6, 1, '#f1efe6');
    R(1, 1, 8, 1, '#cfcbbd');
  }
  if (p.hat === 'hood') {
    R(1, -1, 8, 3, p.hair);
    R(1, 1, 1, 5, p.hair);
    R(8, 1, 1, 5, p.hair);
    R(2, 1, 6, 5, '#12070c');
    R(3, 3, 1, 1, '#ffb347');
    R(6, 3, 1, 1, '#ffb347');
  }
  if (p.hat === 'borik') {
    R(1, -2, 8, 3, '#5a3a22');
    R(3, -3, 4, 1, '#5a3a22');
    R(1, 0, 8, 1, '#efe9dc');
    R(5, -4, 1, 1, '#e2c16a');
  }
  if (p.hat === 'helmet') {
    R(2, -2, 6, 3, '#8d96a3');
    R(3, -3, 4, 1, '#8d96a3');
    R(4, -5, 2, 2, '#8d96a3');
    R(4, -6, 2, 1, '#d9b45a');
    R(1, 1, 1, 4, '#6d7581');
    R(8, 1, 1, 4, '#6d7581');
  }
  if (p.hat === 'bun') R(4, -2, 3, 2, p.hair);
}

const portrait = (p: PersonSpec) =>
  mk(14, 16, (c) => {
    c.fillStyle = '#10263c';
    c.fillRect(0, 0, 14, 16);
    person(c, 7, p.hat && p.hat !== 'bun' ? 24 : 22, p, 0, 'down', true);
  }).toDataURL();

const icon = (f: (c: CanvasRenderingContext2D) => void) =>
  mk(14, 16, (c) => {
    c.fillStyle = '#10263c';
    c.fillRect(0, 0, 14, 16);
    f(c);
  }).toDataURL();

export const WHO: Record<string, { name: string; img: string }> = {};
for (const k in P) WHO[k] = { name: P[k].name, img: portrait(P[k]) };
WHO.art = {
  name: 'Тарих бөлігі табылды',
  img: icon((c) => {
    c.fillStyle = '#d9b45a';
    c.fillRect(6, 3, 2, 10);
    c.fillRect(4, 5, 6, 6);
    c.fillRect(3, 7, 8, 2);
    c.fillStyle = '#fff3c4';
    c.fillRect(5, 6, 2, 2);
  }),
};
WHO.note = {
  name: 'Жазба',
  img: icon((c) => {
    c.fillStyle = '#ead9b0';
    c.fillRect(3, 3, 8, 10);
    c.fillStyle = '#b89648';
    c.fillRect(2, 2, 10, 2);
    c.fillRect(2, 12, 10, 2);
    c.fillStyle = '#172536';
    c.fillRect(5, 6, 4, 1);
    c.fillRect(5, 8, 4, 1);
    c.fillRect(5, 10, 3, 1);
  }),
};

export function sprMound(r: number, stones: boolean | undefined, rng: () => number) {
  return mk(2 * r + 2, (r * 1.4 + 4) | 0, (c) => {
    const cx = r + 1;
    const by = r * 0.95 + 1;
    const ry = r * 0.45;
    c.fillStyle = '#213a35';
    c.beginPath();
    c.ellipse(cx, by + 1, r, ry, 0, 0, 7);
    c.fill();
    c.fillStyle = '#3d6150';
    c.beginPath();
    c.ellipse(cx, by, r, ry, 0, 0, Math.PI);
    c.ellipse(cx, by, r, r * 0.95, 0, Math.PI, Math.PI * 2);
    c.fill();
    c.fillStyle = '#507a5c';
    c.beginPath();
    c.ellipse(cx - r * 0.22, by - r * 0.42, r * 0.5, r * 0.3, 0, 0, 7);
    c.fill();
    for (let i = 0; i < r * 2; i++) {
      c.fillStyle = rng() < 0.5 ? '#6a9068' : '#2f4f44';
      c.fillRect((cx - r * 0.8 + rng() * r * 1.6) | 0, (by - r * 0.7 + rng() * r * 0.9) | 0, 1, 2);
    }
    if (stones) {
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI;
        c.fillStyle = i % 2 ? '#a9aeb6' : '#7d838c';
        c.fillRect((cx + Math.cos(a) * r * 0.96 - 1) | 0, (by + Math.sin(a) * ry * 0.96 - 1) | 0, 3, 2);
      }
    }
  });
}

export function sprYurt(top: [string, string, string], band: string, door: string) {
  return mk(52, 44, (c) => {
    c.fillStyle = 'rgba(0,0,0,.3)';
    c.beginPath();
    c.ellipse(26, 39, 24, 5, 0, 0, 7);
    c.fill();
    c.fillStyle = top[1];
    c.fillRect(5, 22, 42, 17);
    c.fillStyle = top[2];
    for (let x = 5; x < 47; x += 4) c.fillRect(x, 22, 1, 17);
    c.fillStyle = top[0];
    c.beginPath();
    c.ellipse(26, 23, 23, 17, 0, Math.PI, Math.PI * 2);
    c.fill();
    c.fillStyle = top[2];
    for (let i = -3; i <= 3; i++) c.fillRect(26 + i * 6, 9 + Math.abs(i) * 3, 1, 14 - Math.abs(i) * 3);
    c.fillStyle = band;
    c.fillRect(5, 23, 42, 2);
    c.fillStyle = '#d9b45a';
    c.fillRect(5, 25, 42, 1);
    c.fillStyle = '#7a4a2a';
    c.fillRect(22, 5, 8, 3);
    c.fillStyle = '#d9b45a';
    c.fillRect(20, 26, 12, 13);
    c.fillStyle = door;
    c.fillRect(21, 27, 10, 12);
    c.fillStyle = '#d9b45a';
    c.fillRect(25, 31, 2, 2);
  });
}

export function sprTree(a: string, b: string, d: string) {
  return mk(22, 28, (c) => {
    c.fillStyle = 'rgba(0,0,0,.28)';
    c.fillRect(5, 25, 13, 2);
    c.fillStyle = '#4a3a2e';
    c.fillRect(10, 16, 3, 10);
    c.fillStyle = a;
    c.beginPath();
    c.arc(11, 11, 10, 0, 7);
    c.fill();
    c.fillStyle = b;
    c.beginPath();
    c.arc(9, 9, 7, 0, 7);
    c.fill();
    c.fillStyle = d;
    c.fillRect(6, 6, 3, 2);
    c.fillRect(11, 4, 2, 2);
  });
}

export const sprPoplar = mk(12, 34, (c) => {
  c.fillStyle = 'rgba(0,0,0,.28)';
  c.fillRect(2, 32, 8, 2);
  c.fillStyle = '#4a3a2e';
  c.fillRect(5, 26, 2, 7);
  c.fillStyle = '#4f5e2c';
  c.beginPath();
  c.ellipse(6, 15, 5, 14, 0, 0, 7);
  c.fill();
  c.fillStyle = '#6b7a3a';
  c.beginPath();
  c.ellipse(5, 13, 3, 10, 0, 0, 7);
  c.fill();
});

export function sprStele() {
  return mk(10, 20, (c) => {
    c.fillStyle = 'rgba(0,0,0,.3)';
    c.fillRect(1, 18, 8, 2);
    c.fillStyle = '#8b8f96';
    c.fillRect(2, 3, 6, 16);
    c.fillRect(3, 2, 4, 1);
    c.fillStyle = '#6a6f78';
    c.fillRect(7, 3, 1, 16);
    c.fillStyle = '#d9b45a';
    c.fillRect(4, 6, 2, 1);
    c.fillRect(3, 8, 4, 1);
    c.fillRect(4, 10, 1, 3);
    c.fillRect(3, 14, 3, 1);
  });
}

export function sprHorse(body: string, mane: string) {
  return mk(22, 16, (c) => {
    c.fillStyle = 'rgba(0,0,0,.28)';
    c.fillRect(4, 14, 14, 2);
    c.fillStyle = mane;
    c.fillRect(5, 9, 2, 6);
    c.fillRect(13, 9, 2, 6);
    c.fillStyle = body;
    c.fillRect(4, 5, 12, 5);
    c.fillRect(14, 2, 3, 5);
    c.fillRect(15, 1, 5, 3);
    c.fillStyle = mane;
    c.fillRect(2, 5, 2, 6);
    c.fillRect(13, 1, 2, 4);
    c.fillStyle = '#111';
    c.fillRect(18, 2, 1, 1);
  });
}

export const sprCamel = mk(24, 20, (c) => {
  c.fillStyle = 'rgba(0,0,0,.28)';
  c.fillRect(4, 18, 16, 2);
  c.fillStyle = '#8a6a40';
  c.fillRect(6, 12, 2, 7);
  c.fillRect(15, 12, 2, 7);
  c.fillStyle = '#b88f5c';
  c.fillRect(4, 8, 15, 5);
  c.fillRect(7, 5, 4, 3);
  c.fillRect(13, 5, 4, 3);
  c.fillRect(18, 3, 2, 7);
  c.fillRect(19, 2, 4, 2);
  c.fillStyle = '#111';
  c.fillRect(21, 2, 1, 1);
});

export function sprBanner(col: string, emb: string) {
  return mk(12, 26, (c) => {
    c.fillStyle = '#3a2c22';
    c.fillRect(2, 0, 1, 26);
    c.fillStyle = col;
    c.fillRect(3, 2, 8, 7);
    c.fillRect(3, 9, 6, 1);
    c.fillStyle = emb;
    c.fillRect(6, 4, 2, 3);
    c.fillRect(5, 5, 4, 1);
  });
}

export const sprPebble = mk(6, 5, (c) => {
  c.fillStyle = '#7d838c';
  c.fillRect(0, 2, 6, 3);
  c.fillRect(1, 1, 4, 1);
  c.fillStyle = '#a9aeb6';
  c.fillRect(1, 2, 2, 1);
});

export const sprPetro = mk(34, 22, (c) => {
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.beginPath();
  c.ellipse(17, 19, 16, 3, 0, 0, 7);
  c.fill();
  c.fillStyle = '#5d5650';
  c.beginPath();
  c.moveTo(2, 19);
  c.lineTo(6, 5);
  c.lineTo(16, 1);
  c.lineTo(28, 4);
  c.lineTo(33, 19);
  c.fill();
  c.fillStyle = '#7b726a';
  c.beginPath();
  c.moveTo(6, 17);
  c.lineTo(8, 7);
  c.lineTo(16, 4);
  c.lineTo(26, 6);
  c.lineTo(29, 17);
  c.fill();
  c.fillStyle = '#d9b45a';
  [
    [10, 10],
    [11, 9],
    [12, 10],
    [13, 10],
    [11, 12],
    [13, 12],
    [18, 8],
    [19, 9],
    [20, 9],
    [21, 8],
    [19, 11],
    [21, 11],
    [23, 12],
    [24, 11],
  ].forEach((p) => c.fillRect(p[0], p[1], 1, 1));
});

export const sprBalbal = mk(10, 18, (c) => {
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.fillRect(1, 16, 8, 2);
  c.fillStyle = '#8b8f96';
  c.fillRect(2, 2, 6, 15);
  c.fillRect(3, 1, 4, 1);
  c.fillStyle = '#6a6f78';
  c.fillRect(7, 2, 1, 15);
  c.fillStyle = '#4a4f58';
  c.fillRect(3, 5, 1, 1);
  c.fillRect(6, 5, 1, 1);
  c.fillRect(4, 7, 2, 1);
  c.fillRect(3, 11, 4, 1);
  c.fillStyle = '#b9bec6';
  c.fillRect(5, 10, 2, 2);
});

export function sprKultegin(rng: () => number) {
  return mk(32, 58, (c) => {
    c.fillStyle = 'rgba(0,0,0,.3)';
    c.beginPath();
    c.ellipse(16, 55, 15, 3, 0, 0, 7);
    c.fill();
    c.fillStyle = '#5f6f63';
    c.beginPath();
    c.ellipse(16, 50, 14, 6, 0, 0, 7);
    c.fill();
    c.fillStyle = '#738878';
    c.beginPath();
    c.ellipse(16, 49, 12, 4, 0, 0, 7);
    c.fill();
    c.fillRect(13, 43, 6, 4);
    c.fillStyle = '#9a9ea6';
    c.fillRect(8, 10, 16, 38);
    c.fillStyle = '#7d828b';
    c.fillRect(22, 10, 2, 38);
    c.fillStyle = '#6b6f78';
    c.fillRect(7, 4, 18, 8);
    c.fillRect(9, 2, 14, 2);
    c.fillStyle = '#8b8f98';
    c.fillRect(10, 5, 4, 3);
    c.fillRect(18, 5, 4, 3);
    c.fillStyle = '#3e434b';
    for (let col = 0; col < 3; col++) {
      for (let y = 14; y < 44; y += 3) {
        if (rng() < 0.85) c.fillRect(11 + col * 4, y, 2, 2);
      }
    }
  });
}

export function sprTent(a: string, b: string) {
  return mk(40, 30, (c) => {
    c.fillStyle = 'rgba(0,0,0,.28)';
    c.fillRect(3, 27, 34, 3);
    c.fillStyle = '#4a3a2e';
    c.fillRect(4, 12, 2, 16);
    c.fillRect(34, 12, 2, 16);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? a : b;
      c.beginPath();
      c.moveTo(20, 1);
      c.lineTo(2 + i * 4.5, 13);
      c.lineTo(6.5 + i * 4.5, 13);
      c.fill();
    }
    c.fillStyle = a;
    c.fillRect(2, 13, 36, 2);
    c.fillStyle = '#c98c45';
    for (let i = 0; i < 5; i++) c.fillRect(9 + i * 5, 20, 4, 4);
    c.fillStyle = '#7a4a2a';
    c.fillRect(7, 24, 26, 3);
  });
}

function dome(c: CanvasRenderingContext2D, cx: number, by: number, r: number, a: string, b: string) {
  c.fillStyle = a;
  c.beginPath();
  c.ellipse(cx, by, r, r * 1.05, 0, Math.PI, Math.PI * 2);
  c.fill();
  c.fillStyle = b;
  for (let i = -3; i <= 3; i++) {
    c.fillRect(cx + (i * r) / 4, by - r * Math.sqrt(1 - (i / 4) * (i / 4)) * 1.02, 1, r * Math.sqrt(1 - (i / 4) * (i / 4)));
  }
  c.fillStyle = 'rgba(255,255,255,.25)';
  c.beginPath();
  c.ellipse(cx - r * 0.35, by - r * 0.6, r * 0.18, r * 0.3, 0, 0, 7);
  c.fill();
}

export const sprMausoleum = mk(170, 122, (c) => {
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.fillRect(6, 114, 160, 7);
  c.fillStyle = '#c9a06a';
  c.fillRect(10, 52, 152, 64);
  for (let y = 54; y < 116; y += 4) {
    c.fillStyle = '#b88f5c';
    c.fillRect(10, y, 152, 1);
  }
  c.fillStyle = '#b88f5c';
  c.fillRect(100, 38, 52, 16);
  dome(c, 126, 40, 27, '#2f7fb8', '#256a9c');
  c.fillStyle = '#d9b45a';
  c.fillRect(125, 8, 2, 6);
  c.fillStyle = '#b88f5c';
  c.fillRect(22, 48, 34, 8);
  dome(c, 39, 50, 15, '#3a8fc6', '#2f7fb8');
  c.fillStyle = '#d4ab74';
  c.fillRect(54, 10, 52, 106);
  c.fillStyle = '#b88f5c';
  c.fillRect(54, 10, 52, 3);
  c.fillStyle = '#2f7fb8';
  c.fillRect(58, 16, 44, 4);
  c.fillStyle = '#5fb3d9';
  for (let x = 60; x < 100; x += 6) c.fillRect(x, 17, 3, 2);
  c.fillStyle = '#24557c';
  c.beginPath();
  c.moveTo(64, 116);
  c.lineTo(64, 48);
  c.quadraticCurveTo(80, 24, 96, 48);
  c.lineTo(96, 116);
  c.fill();
  c.fillStyle = '#1a2f45';
  c.beginPath();
  c.moveTo(70, 116);
  c.lineTo(70, 54);
  c.quadraticCurveTo(80, 38, 90, 54);
  c.lineTo(90, 116);
  c.fill();
  c.fillStyle = '#5a3a22';
  c.fillRect(74, 92, 12, 24);
  c.fillStyle = '#d9b45a';
  c.fillRect(79, 100, 2, 2);
  c.fillStyle = '#c09564';
  c.fillRect(50, 8, 6, 108);
  c.fillRect(104, 8, 6, 108);
  c.fillStyle = '#2f7fb8';
  for (let y = 20; y < 110; y += 12) {
    c.fillRect(51, y, 4, 3);
    c.fillRect(105, y, 4, 3);
  }
  c.fillStyle = '#2f7fb8';
  for (let x = 14; x < 160; x += 10) {
    if (x > 50 && x < 110) continue;
    c.fillRect(x, 66, 6, 8);
    c.fillStyle = '#24557c';
    c.fillRect(x + 1, 68, 4, 6);
    c.fillStyle = '#2f7fb8';
  }
  c.fillStyle = '#5fb3d9';
  c.fillRect(10, 58, 40, 2);
  c.fillRect(110, 58, 52, 2);
});

export const sprThrone = mk(84, 38, (c) => {
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.fillRect(2, 34, 80, 4);
  c.fillStyle = '#5a3a1e';
  c.fillRect(2, 14, 80, 22);
  c.fillStyle = '#6b4426';
  c.fillRect(2, 14, 80, 4);
  c.fillStyle = '#a8322c';
  c.fillRect(22, 18, 40, 18);
  c.fillStyle = '#d9b45a';
  c.fillRect(22, 18, 40, 1);
  c.fillRect(22, 35, 40, 1);
  for (let i = 0; i < 5; i++) {
    c.fillRect(27 + i * 7, 24, 3, 3);
    c.fillRect(28 + i * 7, 23, 1, 5);
  }
  c.fillStyle = '#d9b45a';
  c.fillRect(32, 0, 20, 16);
  c.fillStyle = '#a8322c';
  c.fillRect(35, 3, 14, 12);
  c.fillStyle = '#f3dc98';
  c.fillRect(41, 0, 2, 3);
});

export const sprWarTent = mk(36, 30, (c) => {
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.fillRect(2, 27, 32, 3);
  c.fillStyle = '#7a5a3a';
  c.beginPath();
  c.moveTo(18, 1);
  c.lineTo(2, 28);
  c.lineTo(34, 28);
  c.fill();
  c.fillStyle = '#5f452c';
  c.beginPath();
  c.moveTo(18, 1);
  c.lineTo(18, 28);
  c.lineTo(34, 28);
  c.fill();
  c.fillStyle = '#2a1c14';
  c.beginPath();
  c.moveTo(18, 14);
  c.lineTo(13, 28);
  c.lineTo(23, 28);
  c.fill();
  c.fillStyle = '#d9b45a';
  c.fillRect(17, 0, 2, 3);
});

export const sprSpears = mk(20, 26, (c) => {
  c.fillStyle = 'rgba(0,0,0,.25)';
  c.fillRect(1, 24, 18, 2);
  c.fillStyle = '#5a3a22';
  c.fillRect(1, 16, 18, 2);
  for (let i = 0; i < 4; i++) {
    c.fillStyle = '#6b4426';
    c.fillRect(3 + i * 4, 4, 1, 21);
    c.fillStyle = '#c3cad3';
    c.fillRect(2 + i * 4, 1, 3, 3);
    c.fillRect(3 + i * 4, 0, 1, 1);
  }
});

export function sprShelf(w: number, rng: () => number) {
  return mk(w, 42, (c) => {
    c.fillStyle = 'rgba(0,0,0,.35)';
    c.fillRect(0, 38, w, 4);
    c.fillStyle = '#3a2616';
    c.fillRect(0, 0, w, 40);
    c.fillStyle = '#4a321e';
    c.fillRect(2, 2, w - 4, 36);
    const cols = ['#7a2a2a', '#2a4a6a', '#5a4a2a', '#3a5a3a', '#6a5a3a', '#4a3a5a', '#8a6a3a', '#2a3a3a'];
    for (let r = 0; r < 3; r++) {
      let x = 3;
      while (x < w - 4) {
        const bw = 2 + ((rng() * 3) | 0);
        const bh = 7 + ((rng() * 3) | 0);
        if (rng() < 0.12) {
          x += bw;
          continue;
        }
        c.fillStyle = cols[(rng() * cols.length) | 0];
        c.fillRect(x, 4 + r * 12 + (10 - bh), bw, bh);
        c.fillStyle = 'rgba(255,255,255,.12)';
        c.fillRect(x, 4 + r * 12 + (10 - bh) + 2, bw, 1);
        x += bw + 1;
      }
      c.fillStyle = '#2a1a0e';
      c.fillRect(2, 14 + r * 12, w - 4, 2);
    }
  });
}

export const sprDesk = mk(46, 26, (c) => {
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.fillRect(2, 22, 42, 4);
  c.fillStyle = '#4a2e1a';
  c.fillRect(2, 8, 42, 16);
  c.fillStyle = '#6b4426';
  c.fillRect(2, 6, 42, 5);
  c.fillStyle = '#e8dcc0';
  c.fillRect(8, 4, 10, 6);
  c.fillRect(20, 5, 8, 5);
  c.fillStyle = '#b9ad92';
  c.fillRect(9, 6, 8, 1);
  c.fillRect(9, 8, 6, 1);
  c.fillStyle = '#2f4f3f';
  c.fillRect(34, 0, 6, 3);
  c.fillStyle = '#d9b45a';
  c.fillRect(36, 3, 2, 4);
  c.fillStyle = '#fff3c4';
  c.fillRect(35, 3, 4, 1);
});

export const sprSafe = mk(20, 24, (c) => {
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.fillRect(1, 21, 18, 3);
  c.fillStyle = '#2f3f3a';
  c.fillRect(1, 2, 18, 20);
  c.fillStyle = '#3d524b';
  c.fillRect(3, 4, 14, 16);
  c.fillStyle = '#9aa79f';
  c.beginPath();
  c.arc(10, 12, 4, 0, 7);
  c.fill();
  c.fillStyle = '#2f3f3a';
  c.fillRect(9, 9, 2, 4);
  c.fillStyle = '#d9b45a';
  c.fillRect(15, 11, 2, 3);
});

export const sprCabinet = mk(30, 24, (c) => {
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.fillRect(1, 21, 28, 3);
  c.fillStyle = '#5a3a22';
  c.fillRect(1, 2, 28, 20);
  for (let r = 0; r < 3; r++) {
    for (let k = 0; k < 3; k++) {
      c.fillStyle = '#6b4a2e';
      c.fillRect(3 + k * 9, 4 + r * 6, 8, 5);
      c.fillStyle = '#d9b45a';
      c.fillRect(6 + k * 9, 6 + r * 6, 2, 1);
    }
  }
});

export const sprGlobe = mk(16, 22, (c) => {
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.fillRect(2, 20, 12, 2);
  c.fillStyle = '#5a3a22';
  c.fillRect(7, 13, 2, 7);
  c.fillRect(4, 19, 8, 2);
  c.strokeStyle = '#d9b45a';
  c.lineWidth = 1;
  c.beginPath();
  c.arc(8, 8, 6.5, 0, 7);
  c.stroke();
  c.fillStyle = '#2a5a6a';
  c.beginPath();
  c.arc(8, 8, 5, 0, 7);
  c.fill();
  c.fillStyle = '#6a8a4a';
  c.fillRect(5, 6, 3, 2);
  c.fillRect(9, 9, 3, 2);
});

export function sprTowerB(w: number, h: number, col: string, win: string, rng: () => number) {
  return mk(w, h, (c) => {
    c.fillStyle = col;
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.12)';
    c.fillRect(0, 0, Math.ceil(w / 3), h);
    for (let y = 4; y < h - 2; y += 5) {
      for (let x = 2; x < w - 2; x += 4) {
        c.fillStyle = rng() < 0.3 ? win : 'rgba(20,40,70,.35)';
        c.fillRect(x, y, 2, 3);
      }
    }
  });
}

export const sprBaiterek = mk(52, 178, (c) => {
  c.fillStyle = 'rgba(0,0,0,.25)';
  c.beginPath();
  c.ellipse(26, 174, 22, 4, 0, 0, 7);
  c.fill();
  c.fillStyle = '#cfd6dd';
  c.fillRect(10, 166, 32, 9);
  c.fillStyle = '#e9eef2';
  c.fillRect(12, 164, 28, 4);
  for (let y = 58; y < 166; y++) {
    const t = (y - 58) / 108;
    const w = 6 + t * 10;
    c.fillStyle = '#eef2f5';
    c.fillRect(26 - w, y, w * 2, 1);
    if (y % 6 === 0) {
      c.fillStyle = '#9fb0bd';
      c.fillRect(26 - w, y, w * 2, 1);
    }
  }
  c.strokeStyle = '#b9c6d0';
  c.lineWidth = 1;
  for (let y = 60; y < 164; y += 8) {
    c.beginPath();
    c.moveTo(20, y);
    c.lineTo(32, y + 8);
    c.moveTo(32, y);
    c.lineTo(20, y + 8);
    c.stroke();
  }
  c.strokeStyle = '#eef2f5';
  c.lineWidth = 2;
  [
    [-22, -6],
    [-15, -16],
    [-6, -20],
    [6, -20],
    [15, -16],
    [22, -6],
  ].forEach(([dx, dy]) => {
    c.beginPath();
    c.moveTo(26, 60);
    c.quadraticCurveTo(26 + dx * 0.4, 48, 26 + dx, 30 + dy * 0.3);
    c.stroke();
  });
  const g = c.createRadialGradient(22, 22, 2, 26, 28, 16);
  g.addColorStop(0, '#fff6c8');
  g.addColorStop(0.4, '#f0c24a');
  g.addColorStop(1, '#a8781e');
  c.fillStyle = g;
  c.beginPath();
  c.arc(26, 28, 14, 0, 7);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.6)';
  c.fillRect(20, 20, 3, 3);
});

export const sprFlag = mk(28, 52, (c) => {
  c.fillStyle = 'rgba(0,0,0,.25)';
  c.fillRect(0, 50, 6, 2);
  c.fillStyle = '#e6e9ec';
  c.fillRect(2, 0, 2, 51);
  c.fillStyle = '#00afca';
  c.fillRect(4, 3, 23, 14);
  c.fillStyle = '#f6d34a';
  c.fillRect(5, 4, 2, 12);
  c.beginPath();
  c.arc(17, 8, 3, 0, 7);
  c.fill();
  c.fillRect(12, 12, 10, 1);
  c.fillRect(14, 13, 6, 1);
});

export const sprBench = mk(20, 10, (c) => {
  c.fillStyle = 'rgba(0,0,0,.25)';
  c.fillRect(1, 8, 18, 2);
  c.fillStyle = '#7a5a3a';
  c.fillRect(1, 2, 18, 3);
  c.fillRect(1, 5, 18, 2);
  c.fillStyle = '#3a3f45';
  c.fillRect(2, 7, 2, 2);
  c.fillRect(16, 7, 2, 2);
});

export const sprLamp = mk(8, 28, (c) => {
  c.fillStyle = 'rgba(0,0,0,.25)';
  c.fillRect(1, 26, 6, 2);
  c.fillStyle = '#3a3f45';
  c.fillRect(3, 4, 2, 23);
  c.fillStyle = '#f6e7a8';
  c.fillRect(1, 1, 6, 4);
});

export function sprStand(col: string) {
  return mk(36, 30, (c) => {
    c.fillStyle = 'rgba(0,0,0,.28)';
    c.fillRect(4, 27, 28, 3);
    c.fillStyle = '#3a3f45';
    c.fillRect(8, 18, 2, 10);
    c.fillRect(26, 18, 2, 10);
    c.fillStyle = col;
    c.fillRect(2, 2, 32, 18);
    c.fillStyle = '#f3dc98';
    c.fillRect(2, 2, 32, 2);
    c.fillStyle = 'rgba(255,255,255,.7)';
    c.fillRect(6, 7, 14, 2);
    c.fillRect(6, 11, 22, 1);
    c.fillRect(6, 14, 18, 1);
  });
}

export const sprMonument = mk(18, 46, (c) => {
  c.fillStyle = 'rgba(0,0,0,.25)';
  c.fillRect(1, 43, 16, 3);
  c.fillStyle = '#d8d4cb';
  c.fillRect(2, 36, 14, 8);
  c.fillStyle = '#eee9de';
  c.fillRect(6, 8, 6, 30);
  c.fillStyle = '#e0b84a';
  c.fillRect(7, 0, 4, 9);
  c.fillRect(5, 3, 8, 2);
});

export function sprBuildRow(w: number, rng: () => number) {
  return mk(w, 96, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 96);
    g.addColorStop(0, '#6fb6e6');
    g.addColorStop(1, '#cbe7f4');
    c.fillStyle = g;
    c.fillRect(0, 0, w, 96);
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) {
      const x = rng() * w;
      const y = 6 + rng() * 18;
      c.globalAlpha = 0.85;
      c.beginPath();
      c.ellipse(x, y, 22, 5, 0, 0, 7);
      c.ellipse(x + 12, y - 3, 12, 5, 0, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    c.fillStyle = '#e8c9a0';
    c.beginPath();
    c.moveTo(70, 92);
    c.lineTo(96, 40);
    c.lineTo(122, 92);
    c.fill();
    c.fillStyle = '#d8b48a';
    c.beginPath();
    c.moveTo(96, 40);
    c.lineTo(122, 92);
    c.lineTo(104, 92);
    c.fill();
    let x = 130;
    while (x < w - 20) {
      const bw = (16 + rng() * 22) | 0;
      const bh = (30 + rng() * 50) | 0;
      if (Math.abs(x - w / 2) < 50) {
        x += 10;
        continue;
      }
      c.drawImage(sprTowerB(bw, bh, rng() < 0.5 ? '#6f9fc4' : '#8db2cc', '#fff3c4', rng), x, 96 - bh);
      x += bw + 2 + rng() * 8;
    }
    c.fillStyle = '#f4f1e6';
    c.fillRect(w - 150, 62, 60, 34);
    c.fillStyle = '#2f7fb8';
    c.beginPath();
    c.ellipse(w - 120, 62, 16, 14, 0, Math.PI, 2 * Math.PI);
    c.fill();
    c.fillStyle = '#d9b45a';
    c.fillRect(w - 121, 44, 2, 6);
    c.fillStyle = '#4f8a46';
    c.fillRect(0, 90, w, 6);
  });
}

export function drawBattle(c: CanvasRenderingContext2D) {
  const g = c.createLinearGradient(0, 0, 0, 80);
  g.addColorStop(0, '#f2a65a');
  g.addColorStop(0.6, '#e6c27a');
  g.addColorStop(1, '#8a9a5a');
  c.fillStyle = g;
  c.fillRect(0, 0, 80, 80);
  c.fillStyle = '#fff0c0';
  c.beginPath();
  c.arc(62, 16, 6, 0, 7);
  c.fill();
  c.fillStyle = '#7a5a6a';
  c.beginPath();
  c.moveTo(0, 40);
  c.lineTo(14, 26);
  c.lineTo(26, 36);
  c.lineTo(40, 22);
  c.lineTo(56, 38);
  c.lineTo(70, 28);
  c.lineTo(80, 36);
  c.lineTo(80, 46);
  c.lineTo(0, 46);
  c.fill();
  c.fillStyle = '#6b7a3a';
  c.fillRect(0, 46, 80, 34);
  c.fillStyle = '#5a6a32';
  for (let i = 0; i < 40; i++) c.fillRect((i * 37) % 80, 48 + ((i * 13) % 30), 2, 1);
  const pers: PersonSpec = { name: '', skin: '#d9ab84', hair: '#2a1a10', coat: '#8a6a3a', belt: '#d9b45a', boots: '#3a2a1a', hat: 'helmet' };
  for (let i = 0; i < 5; i++) {
    person(c, 6 + i * 6, 62 + (i % 2) * 6, pers, 0, 'right');
    c.fillStyle = '#c3cad3';
    c.fillRect(8 + i * 6, 40 + (i % 2) * 6, 1, 14);
  }
  c.fillStyle = '#b8433a';
  c.fillRect(4, 36, 1, 24);
  c.fillStyle = '#e2c16a';
  c.fillRect(5, 36, 7, 5);
  const ms: PersonSpec = { name: '', skin: '#d4a47e', hair: '#1a1216', coat: '#1f8f8a', belt: '#d9b45a', boots: '#2a2230', hat: 'kulah' };
  for (let i = 0; i < 4; i++) {
    c.drawImage(sprHorse('#6b4630', '#2a1c14'), 52 + i * 7 - (i % 2) * 4, 58 + (i % 2) * 8);
    person(c, 63 + i * 7 - (i % 2) * 4, 63 + (i % 2) * 8, ms, 0, 'left', true);
  }
  c.drawImage(sprHorse('#e9e2d0', '#8a8478'), 42, 46);
  person(c, 52, 51, P.tomiris, 0, 'left', true);
  c.fillStyle = '#1f8f8a';
  c.fillRect(74, 30, 1, 26);
  c.fillStyle = '#d9b45a';
  c.fillRect(68, 30, 6, 5);
}

export function tiles(c: CanvasRenderingContext2D, w: number, h: number, cols: string[], s: number, rng: () => number) {
  for (let y = 0; y < h; y += s) {
    for (let x = 0; x < w; x += s) {
      c.fillStyle = cols[(rng() * cols.length) | 0];
      c.fillRect(x, y, s, s);
    }
  }
}

export function specks(c: CanvasRenderingContext2D, w: number, h: number, n: number, cols: string[], rng: () => number, y0 = 0) {
  for (let i = 0; i < n; i++) {
    const x = (rng() * w) | 0;
    const y = (y0 + rng() * (h - y0)) | 0;
    c.fillStyle = cols[(rng() * cols.length) | 0];
    c.fillRect(x, y, 1, rng() < 0.7 ? 2 : 1);
  }
}

export function path(c: CanvasRenderingContext2D, pts: number[][], cols: string[], wd: number, rng: () => number) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let t = 0; t <= d; t += 3) {
      const x = a[0] + ((b[0] - a[0]) * t) / d;
      const y = a[1] + ((b[1] - a[1]) * t) / d;
      c.fillStyle = cols[(rng() * cols.length) | 0];
      c.fillRect((x - wd / 2 + rng() * 3) | 0, (y - wd / 3 + rng() * 2) | 0, (wd + rng() * 3) | 0, (wd * 0.55) | 0);
    }
  }
}

export function mountains(c: CanvasRenderingContext2D, w: number, base: number, n: number, snow: [string, string], a: string, b: string, rng: () => number) {
  for (let i = 0; i < n; i++) {
    const x = i * (w / n) + rng() * 18 - 6;
    const h = 28 + rng() * 20;
    const ww = 40 + rng() * 18;
    for (let r = 0; r < h; r++) {
      const q = (ww * r) / h;
      c.fillStyle = r < h * 0.3 ? snow[0] : a;
      c.fillRect((x - q / 2) | 0, (base - h + r) | 0, Math.ceil(q / 2), 1);
      c.fillStyle = r < h * 0.3 ? snow[1] : b;
      c.fillRect(x | 0, (base - h + r) | 0, Math.ceil(q / 2), 1);
    }
  }
}

export function put(W: WorldData, spr: HTMLCanvasElement, x: number, y: number, ox: number, oy: number, ob?: Obstacle) {
  W.statics.push({ spr, x, y, ox, oy });
  if (ob) W.obs.push(ob);
}

export const E_ = (x: number, y: number, rx: number, ry: number): Obstacle => ({ x, y, rx, ry });
