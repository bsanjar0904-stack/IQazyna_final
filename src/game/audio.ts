interface MusicMode {
  bpm: number;
  root: number;
  sc: number[];
  rh: number[];
  den: number;
}

const MUS: MusicMode[] = [
  { bpm: 132, root: 146.83, sc: [0, 2, 5, 7, 9, 12, 14, 17], rh: [1, 0, 1, 1, 1, 0, 1, 1], den: 0.7 },
  { bpm: 116, root: 130.81, sc: [0, 3, 5, 7, 10, 12, 15, 17], rh: [1, 0, 1, 0, 1, 1, 1, 0], den: 0.6 },
  { bpm: 156, root: 146.83, sc: [0, 2, 5, 7, 9, 12, 14, 17], rh: [1, 1, 1, 0, 1, 1, 1, 0], den: 0.8 },
  { bpm: 76, root: 110, sc: [0, 1, 5, 7, 8, 12, 13, 17], rh: [1, 0, 0, 0, 1, 0, 0, 0], den: 0.35 },
  { bpm: 124, root: 146.83, sc: [0, 2, 4, 7, 9, 12, 14, 16], rh: [1, 0, 1, 1, 1, 0, 1, 0], den: 0.7 },
];

export class GameAudio {
  c: AudioContext | null = null;
  on = true;
  master: GainNode | null = null;
  music: GainNode | null = null;
  cache = new Map<number, AudioBuffer>();
  next = 0;
  step = 0;
  mode = 0;
  drone: { g: GainNode; os: OscillatorNode[]; lfo: OscillatorNode } | null = null;
  ph: number[][] = [];
  timer: number | null = null;
  private isStartedFn: () => boolean;

  constructor(isStartedFn: () => boolean) {
    this.isStartedFn = isStartedFn;
    this.mkPhrases();
  }

  private mkPhrases() {
    MUS.forEach((m, k) => {
      let s = 900 + k * 31;
      const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
      let n = 3;
      const p: number[] = [];
      for (let i = 0; i < 32; i++) {
        if (r() < m.den) {
          n = Math.max(0, Math.min(m.sc.length - 1, n + ((r() * 5) | 0) - 2));
          p.push(n);
        } else {
          p.push(-1);
        }
      }
      for (let i = 16; i < 32; i++) {
        if (r() < 0.6) p[i] = p[i - 16];
      }
      p[31] = 0;
      p[0] = 0;
      this.ph[k] = p;
    });
  }

  init() {
    if (this.c) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    try {
      this.c = new AC();
    } catch {
      return;
    }
    const c = this.c;
    this.master = c.createGain();
    this.master.gain.value = this.on ? 0.9 : 0;
    this.master.connect(c.destination);
    this.music = c.createGain();
    this.music.gain.value = 0.6;
    this.music.connect(this.master);

    const dl = c.createDelay();
    dl.delayTime.value = 0.24;
    const fb = c.createGain();
    fb.gain.value = 0.25;
    const lp = c.createBiquadFilter();
    lp.frequency.value = 1600;
    this.music.connect(dl);
    dl.connect(lp);
    lp.connect(fb);
    fb.connect(dl);
    lp.connect(this.master);

    this.timer = window.setInterval(() => this.sched(), 60);
  }

  resume() {
    if (this.c && this.c.state !== 'running') {
      void this.c.resume();
    }
  }

  private pluckBuf(f: number): AudioBuffer {
    const k = Math.round(f * 10);
    const existing = this.cache.get(k);
    if (existing) return existing;
    const c = this.c!;
    const sr = c.sampleRate;
    const N = Math.max(2, Math.round(sr / f));
    const len = Math.round(sr * 1.5);
    const b = c.createBuffer(1, len, sr);
    const d = b.getChannelData(0);
    for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1;
    for (let i = N; i < len; i++) d[i] = (d[i - N] + d[i - N + 1]) * 0.4983;
    this.cache.set(k, b);
    return b;
  }

  private pluck(f: number, t: number, v: number, dest?: AudioNode) {
    if (!this.c || !this.music) return;
    const s = this.c.createBufferSource();
    s.buffer = this.pluckBuf(f);
    const g = this.c.createGain();
    g.gain.value = v;
    s.connect(g);
    g.connect(dest || this.music);
    s.start(t);
    s.stop(t + 1.5);
  }

  private sched() {
    if (!this.c || !this.on || !this.isStartedFn() || this.c.state !== 'running') return;
    const c = this.c;
    const m = MUS[this.mode];
    const dt = 60 / m.bpm / 2;
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.3) {
      const st = this.step % 32;
      const t = this.next;
      if (m.rh[st % 8]) {
        const strong = st % 4 === 0;
        this.pluck(m.root, t, strong ? 0.09 : 0.05);
        this.pluck((m.root * 4) / 3, t + 0.012, strong ? 0.07 : 0.04);
      }
      const n = this.ph[this.mode][st];
      if (n >= 0) this.pluck(m.root * 2 * Math.pow(2, m.sc[n] / 12), t + 0.02, 0.15);
      this.step++;
      this.next += dt;
    }
  }

  private setDrone(on: boolean) {
    if (!this.c || !this.master) return;
    const c = this.c;
    const t = c.currentTime;
    if (on && !this.drone) {
      const g = c.createGain();
      g.gain.value = 0;
      g.gain.linearRampToValueAtTime(0.035, t + 2);
      const lp = c.createBiquadFilter();
      lp.frequency.value = 520;
      lp.Q.value = 4;
      const lfo = c.createOscillator();
      lfo.frequency.value = 5.2;
      const lg = c.createGain();
      lg.gain.value = 1.6;
      lfo.connect(lg);
      const os = [73.42, 110].map((f) => {
        const o = c.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = f;
        lg.connect(o.frequency);
        o.connect(lp);
        o.start();
        return o;
      });
      lfo.start();
      lp.connect(g);
      g.connect(this.master);
      this.drone = { g, os, lfo };
    } else if (!on && this.drone) {
      const d = this.drone;
      this.drone = null;
      d.g.gain.linearRampToValueAtTime(0, t + 1.2);
      window.setTimeout(() => {
        d.os.forEach((o) => {
          try {
            o.stop();
          } catch {
            // ignore
          }
        });
        try {
          d.lfo.stop();
        } catch {
          // ignore
        }
      }, 1400);
    }
  }

  setMode(i: number) {
    this.mode = i;
    this.step = 0;
    this.setDrone(i === 3);
  }

  setEnabled(enabled: boolean) {
    this.on = enabled;
    if (this.master) this.master.gain.value = this.on ? 0.9 : 0;
  }

  sfx(type: 'ok' | 'get' | 'bad' | 'portal') {
    if (!this.c || !this.on || !this.master) return;
    const c = this.c;
    const t = c.currentTime;
    if (type === 'ok') {
      [0, 4, 7, 12].forEach((s, i) => this.pluck(587.3 * Math.pow(2, s / 12), t + i * 0.055, 0.2, this.master!));
    } else if (type === 'get') {
      [0, 7, 12, 16, 19].forEach((s, i) => this.pluck(523.3 * Math.pow(2, s / 12), t + i * 0.07, 0.2, this.master!));
    } else if (type === 'bad') {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(160, t);
      o.frequency.exponentialRampToValueAtTime(70, t + 0.25);
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 0.3);
    } else if (type === 'portal') {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(220, t);
      o.frequency.exponentialRampToValueAtTime(1320, t + 0.9);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.3);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 1.05);
    }
  }

  destroy() {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.setDrone(false);
    if (this.c) {
      void this.c.close();
      this.c = null;
    }
  }
}
