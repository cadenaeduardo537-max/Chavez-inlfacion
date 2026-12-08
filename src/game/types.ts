export type CharacterId = 'comandante' | 'motorizado' | 'sifrino' | 'dona';
export type MapId = 'caracas' | 'maracaibo' | 'merida' | 'los_roques';
export type MusicId = 'joropo' | 'salsa' | 'gaita' | 'none';
export type GameStatus = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export interface CharacterOption {
  id: CharacterId;
  name: string;
  subtitle: string;
  accent: string;
}

export interface MapOption {
  id: MapId;
  name: string;
  subtitle: string;
  skyTop: string;
  skyBottom: string;
  groundColor: string;
  accent: string;
}

export interface MusicOption {
  id: MusicId;
  name: string;
  subtitle: string;
}

export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 440;
export const GROUND_Y = 356;
export const PLAYER_X = 118;

export const CHARACTERS: CharacterOption[] = [
  {
    id: 'comandante',
    name: 'Comandante',
    subtitle: 'Boina roja y paso firme',
    accent: '#ef4444',
  },
  {
    id: 'motorizado',
    name: 'Motorizado',
    subtitle: 'Casco tricolor y turbo',
    accent: '#38bdf8',
  },
  {
    id: 'sifrino',
    name: 'Sifrino',
    subtitle: 'Lentes oscuros y suéter',
    accent: '#facc15',
  },
  {
    id: 'dona',
    name: 'Doña del CLAP',
    subtitle: 'Bolsa al hombro y chancleta',
    accent: '#22c55e',
  },
];

export const MAPS: MapOption[] = [
  {
    id: 'caracas',
    name: 'Caracas',
    subtitle: 'El Ávila y Parque Central',
    skyTop: '#1e3a5f',
    skyBottom: '#f97316',
    groundColor: '#334155',
    accent: '#22c55e',
  },
  {
    id: 'maracaibo',
    name: 'Maracaibo',
    subtitle: 'Puente sobre el Lago',
    skyTop: '#0c4a6e',
    skyBottom: '#fbbf24',
    groundColor: '#475569',
    accent: '#f59e0b',
  },
  {
    id: 'merida',
    name: 'Mérida',
    subtitle: 'Sierra Nevada y neblina',
    skyTop: '#172554',
    skyBottom: '#60a5fa',
    groundColor: '#3f3f46',
    accent: '#93c5fd',
  },
  {
    id: 'los_roques',
    name: 'Los Roques',
    subtitle: 'Arena blanca y Caribe',
    skyTop: '#0369a1',
    skyBottom: '#67e8f9',
    groundColor: '#d97706',
    accent: '#2dd4bf',
  },
];

export const MUSIC_TRACKS: MusicOption[] = [
  {
    id: 'joropo',
    name: 'Joropo 8-Bit',
    subtitle: 'Arpa y cuatro chiptune',
  },
  {
    id: 'salsa',
    name: 'Salsa Brava',
    subtitle: 'Tumbao retro en clave',
  },
  {
    id: 'gaita',
    name: 'Gaita Zuliana',
    subtitle: 'Ritmo decembrino synth',
  },
  {
    id: 'none',
    name: 'Solo Efectos',
    subtitle: 'Sin música de fondo',
  },
];

export type ObstacleKind =
  | 'cone'
  | 'pothole'
  | 'clap_box'
  | 'transformer'
  | 'rock'
  | 'cooler'
  | 'drone'
  | 'bird'
  | 'bill_plane';

export interface Obstacle {
  id: number;
  kind: ObstacleKind;
  x: number;
  y: number;
  width: number;
  height: number;
  aerial: boolean;
  phase: number;
}

export interface Collectible {
  id: number;
  kind: 'dollar' | 'arepa';
  x: number;
  y: number;
  width: number;
  height: number;
  phase: number;
  collected: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface FloatingLabel {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface Cloud {
  x: number;
  y: number;
  width: number;
  speed: number;
}

export interface PlayerState {
  y: number;
  vy: number;
  isJumping: boolean;
  isDucking: boolean;
  runFrame: number;
  runTimer: number;
  shieldTimer: number;
}

export type UpgradeId = 'economicShield' | 'inflationBuffer' | 'currencyBooster';

export interface ShopInventory {
  economicShield: number; // Consumable charges (max 3)
  inflationBuffer: number; // Consumable 5s slow-mo charges (max 3)
  currencyBoosterLevel: number; // Permanent multiplier level (0..5)
}

export const DEFAULT_INVENTORY: ShopInventory = {
  economicShield: 0,
  inflationBuffer: 0,
  currencyBoosterLevel: 0,
};

export const ECONOMIC_SHIELD_COST = 40;
export const ECONOMIC_SHIELD_MAX = 3;

export const INFLATION_BUFFER_COST = 50;
export const INFLATION_BUFFER_MAX = 3;
export const INFLATION_BUFFER_DURATION = 5.0;

export const CURRENCY_BOOSTER_COSTS = [60, 110, 175, 260, 360];
export const CURRENCY_BOOSTER_MULTIPLIERS = [1.0, 1.25, 1.5, 1.8, 2.15, 2.5];

export function getBoosterMultiplier(level: number): number {
  const idx = Math.max(0, Math.min(CURRENCY_BOOSTER_MULTIPLIERS.length - 1, level));
  return CURRENCY_BOOSTER_MULTIPLIERS[idx];
}

