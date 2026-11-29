export type HeroKey = 'qaisar' | 'qazyna';
export type Facing = 'up' | 'down' | 'left' | 'right';

export interface PersonSpec {
  name: string;
  skin: string;
  hair: string;
  coat: string;
  belt: string;
  boots: string;
  pony?: number;
  hat?: 'turban' | 'hood' | 'crown' | 'kulah' | 'borik' | 'helmet' | 'bun';
  beard?: string;
  long?: number;
  ghost?: number;
  armor?: number;
  glasses?: number;
  mustache?: number;
}

export interface EraProgress {
  done: Record<string, boolean>;
  got: Record<string, boolean>;
  score: number | null;
  intro: boolean;
}

export interface SaveState {
  v: number;
  hero: HeroKey;
  era: number;
  unlocked: number;
  x: number;
  y: number;
  ev: Record<string, EraProgress>;
  notes: Record<string, boolean>;
  final: number | null;
  ended: boolean;
  sound: boolean;
  started: boolean;
  activeQuest?: Record<string, string>;
}

export type QuestStatus = 'locked' | 'pending' | 'active' | 'done';
export type QuestKind = 'main' | 'sub' | 'portal';

export interface QuestItem {
  id: string;
  eraIdx: number;
  kind: QuestKind;
  title: string;
  desc: string;
  x: number;
  y: number;
  status: QuestStatus;
  lockReason?: string;
}

export interface LandmarkItem {
  id: string;
  eraIdx: number;
  title: string;
  desc: string;
  x: number;
  y: number;
  kind: 'landmark' | 'portal';
}

export interface EraTask {
  id: string;
  t: string;
  late?: number;
}

export interface EraArtifact {
  id: string;
  x?: number;
  y?: number;
  hidden?: number;
  n: string;
  x2: string;
}

export interface EraNpc {
  k: string;
  x: number;
  y: number;
  when?: (e: EraProgress) => boolean;
}

export interface Spot {
  x: number;
  y: number;
  r: number;
  label: string;
  mark?: boolean;
  mx?: number;
  my?: number;
  act: () => void;
}

export type Obstacle =
  | { r: [number, number, number, number] }
  | { x: number; y: number; rx: number; ry: number; r?: undefined };

export interface WorldStatic {
  spr: HTMLCanvasElement;
  x: number;
  y: number;
  ox: number;
  oy: number;
}

export interface WorldDyn {
  x: number;
  y: number;
  fire?: number;
  smoke?: number;
  fountain?: number;
  shaft?: number;
}

export interface Firefly {
  x: number;
  y: number;
  p: number;
  g: boolean;
}

export interface WorldData {
  w: number;
  h: number;
  statics: WorldStatic[];
  obs: Obstacle[];
  dyn: WorldDyn[];
  lamps: number[][];
  g: HTMLCanvasElement;
  c: CanvasRenderingContext2D;
  flies: Firefly[];
}

export interface EraSpec {
  id: string;
  name: string;
  place: string;
  period: string;
  short: string;
  w: number;
  h: number;
  spawn: [number, number];
  portal: [number, number] | null;
  fx: [string, string];
  bg: string;
  dark?: boolean;
  artName: string;
  tasks: EraTask[];
  arts: EraArtifact[];
  npcs: EraNpc[];
  intro: string[];
  block?: (x: number, y: number) => boolean;
  build: (W: WorldData, c: CanvasRenderingContext2D, rng: () => number) => void;
  spots: (E: EraProgress) => Array<{
    x: number;
    y: number;
    r: number;
    label: string;
    mark: boolean;
    mx?: number;
    my?: number;
    actionKey: string;
    balbalIndex?: number;
  }>;
}
