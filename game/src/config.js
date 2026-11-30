// Ember Clash — configuration: fighters, stage palette, tuning.
// Two original fighters: Ash the ember brawler (slow, heavy, fireball)
// and Gale the storm dancer (fast, light, wind slash).
// Re-authored tuning pass (w3): slightly shorter rounds, Ash a touch
// quicker on his feet, Gale's jab softened — the dojo rewards pressure.
export const GAME_TITLE = 'Ember Clash: Midnight Dojo';
export const GAME_TAGLINE = 'THE DOJO NEVER SLEEPS.';
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const FLOOR_Y = 600;
export const ROUND_TIME = 56;
export const ROUNDS_TO_WIN = 2;

export const FIGHTERS = [
  {
    name: 'ASH',
    full: 'Ash, Ember Brawler',
    color: '#ff7a2f',
    dark: '#c24e12',
    trim: '#ffd23f',
    skin: '#f2c29b',
    hair: '#ff4d00',
    speed: 3.6,
    jump: -13.8,
    hp: 100,
    jab: { dmg: 5, range: 64, startup: 5, active: 3, recover: 7, reach: 80, kb: 2 },
    kick: { dmg: 9, range: 92, startup: 10, active: 4, recover: 15, reach: 108, kb: 6 },
    special: { dmg: 11, cost: 50, speed: 9.5, startup: 14, recover: 20 },
    weight: 1.0,
  },
  {
    name: 'GALE',
    full: 'Gale, Storm Dancer',
    color: '#2fd8c8',
    dark: '#0f8f84',
    trim: '#e8fff9',
    skin: '#e8b98a',
    hair: '#0e5f6e',
    speed: 4.4,
    jump: -14.2,
    hp: 100,
    jab: { dmg: 3, range: 58, startup: 4, active: 3, recover: 7, reach: 72, kb: 2 },
    kick: { dmg: 7, range: 96, startup: 8, active: 4, recover: 13, reach: 114, kb: 5 },
    special: { dmg: 9, cost: 50, speed: 12.5, startup: 11, recover: 16 },
    weight: 0.9,
  },
];

export const KEYS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', kick: 'KeyG', special: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'Comma', kick: 'Period', special: 'Slash' },
};

export const STAGE = {
  skyTop: '#050510',
  skyMid: '#1b2a6b',
  skyBot: '#4a6fa5',
  sun: '#cfe8ff',
  mountain: '#3a2b5c',
  dojo: '#4a2c1a',
  floor: '#2c2c44',
  floorLine: '#1c1c2e',
  lantern: '#ff5a3c',
};
